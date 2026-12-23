// Clouds with a body: sun on their heads, folds in which the light gets lost, and rims
// that dissolve into the air. And thin cloud that spills over a road.
//
//   const bank = clouds(parent, puffs, { shades:[…five colours, dark to light], lump:16 })
//   const mist = spill(parent, course, [[from, to], …], { colour:'#ffe9e4' })
//   bank.set(time); mist.set(time)
//
// `puffs` is a flat list: x, y, z and the half width, height and depth of each ball. A
// ball is a small sphere. Its skin follows a block of noise that fills the whole sky,
// so neighbours share their folds and grow into one cloud. `lump` is the size of the
// larger folds in metres. A bank is solid, in one draw for each part of the sky, and
// costs a phone little: its soft rim comes from the smoothing of the picture.
import * as T from './three.mjs'
import { rand } from './tracks.mjs'
import { noShadow } from './unmake.mjs'

// Round heads with sharp folds between them, as seen on a cauliflower: the distance to
// the nearest of some scattered points. Red, green and blue say which way it rises,
// alpha how high it is. The block repeats in all directions.
let block
function lumps(size = 32) {
  if (block) return block
  const random = rand(90210), high = new Float32Array(size ** 3), data = new Uint8Array(size ** 3 * 4)
  const heads = cells => {
    const points = Array.from({ length:cells ** 3 }, () => [random(), random(), random()])
    return (x, y, z) => {
      const at = [x, y, z].map(v => v * cells), base = at.map(Math.floor)
      let near = 9
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) {
        const cell = [base[0] + i, base[1] + j, base[2] + k], [a, b, c] = cell.map(v => (v + cells) % cells)
        const p = points[(a * cells + b) * cells + c]
        near = Math.min(near, Math.hypot(cell[0] + p[0] - at[0], cell[1] + p[1] - at[1], cell[2] + p[2] - at[2]))
      }
      return 1 - Math.min(1, near)
    }
  }
  const big = heads(4), small = heads(9), at = (x, y, z) => ((z + size) % size * size + (y + size) % size) * size + (x + size) % size
  for (let z = 0; z < size; z++) for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size, v = y / size, w = z / size
    high[at(x, y, z)] = .72 * big(u, v, w) + .28 * small(u, v, w)
  }
  for (let z = 0; z < size; z++) for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const o = at(x, y, z) * 4, slope = (a, b) => 128 + 127 * Math.max(-1, Math.min(1, (high[a] - high[b]) * size / 2 / steep))
    data[o] = slope(at(x + 1, y, z), at(x - 1, y, z))
    data[o + 1] = slope(at(x, y + 1, z), at(x, y - 1, z))
    data[o + 2] = slope(at(x, y, z + 1), at(x, y, z - 1))
    data[o + 3] = 255 * high[at(x, y, z)]
  }
  block = new T.Data3DTexture(data, size, size, size)
  block.wrapS = block.wrapT = block.wrapR = T.RepeatWrapping
  block.magFilter = T.LinearFilter; block.minFilter = T.LinearMipmapLinearFilter
  block.generateMipmaps = true; block.needsUpdate = true
  // One for all scenes. A scene that is cleared away must not take it along.
  block.dispose = () => {}
  return block
}
// The steepest slope that the block can hold, in heights per block.
const steep = 5

const vertexShader = `
uniform highp sampler3D lumps;
uniform float lump,time,deep;
varying vec3 vNormal,vSpot;
#include <common>
#include <fog_pars_vertex>
void main(){
 vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
 vec4 spot=modelMatrix*instanceMatrix*vec4(position,1.);
 vNormal=normalize(position/size);
 float room=min(deep*lump,.17*min(size.x,min(size.y,size.z)));
 // More goes in than out: a cloud never grows into the road.
 spot.xyz+=vNormal*room*(textureLod(lumps,spot.xyz/(lump*4.)-vec3(0.,time,0.),0.).a-.62);
 vSpot=spot.xyz;
 vec4 mvPosition=viewMatrix*spot;
 gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
}`
const fragmentShader = `
uniform highp sampler3D lumps;
uniform vec3 shades[5],sun,sunColor;
uniform float lump,time,deep,rim;
varying vec3 vNormal,vSpot;
#include <common>
#include <fog_pars_fragment>
void main(){
 // Two layers of the same block, the finer one turned round. Slow air lifts them.
 vec4 a=texture(lumps,vSpot/(lump*4.)-vec3(0.,time,0.)),b=texture(lumps,vSpot.yzx/(lump*1.45)-vec3(time*1.7,0.,0.));
 vec3 whole=normalize(vNormal),rise=(a.xyz*2.-1.)*${(steep / 4).toFixed(3)}+(b.zxy*2.-1.)*${(steep / 4 * .4).toFixed(3)};
 vec3 n=normalize(whole-(rise-whole*dot(rise,whole))*deep*1.5);
 vec3 v=normalize(cameraPosition-vSpot);
 float facing=dot(whole,v),high=a.a*.75+b.a*.25;
 // Against the sun a cloud is thin at its edge, and lights up there.
 float against=max(0.,-dot(v,sun)),thin=1.-smoothstep(.1,.85,facing);
 // Most of the light belongs to the whole form. The folds only break it up.
 float light=1.68+.85*whole.y+.45*dot(whole,sun)+.75*n.y+.95*dot(n,sun)+1.9*(high-.6)+thin*against*against*2.2;
 float slot=clamp(light,0.,3.999),low=floor(slot);int i=int(low);
 vec3 c=mix(shades[i],shades[i+1],slot-low);
 c+=sunColor*thin*pow(against,8.)*.5;
 // The rim frays where the folds are deep. A little grain hides the few steps in
 // which a picture can be smooth.
 vec3 g=fract(gl_FragCoord.xyx*vec3(.1031,.1030,.0973));g+=dot(g,g.yzx+33.33);
 float grain=fract((g.x+g.y)*g.z)-.5,body=smoothstep(rim,rim+.2,facing+(high-.62)*.5);
 gl_FragColor=vec4(c,clamp(body+grain*.2*step(.02,body)*step(body,.98),0.,1.));
 #include <colorspace_fragment>
 #include <fog_fragment>
}`

export function clouds(parent, puffs, { shades = ['#8f93bd', '#b3b6d8', '#d9d6ea', '#f3eef2', '#fffaf0'], lump = 16, deep = .5, fine = 12, sky = 420, name = 'Clouds' } = {}) {
  const rows = Math.max(5, Math.round(fine * .62)), geometry = new T.SphereGeometry(1, fine, rows)
  geometry.deleteAttribute('normal'); geometry.deleteAttribute('uv')
  const material = new T.ShaderMaterial({
    fog:true, alphaToCoverage:true, vertexShader, fragmentShader,
    // Behind a frayed rim one sees what is there. What the picture remembers about
    // the road, in its alpha, stays as if the cloud were solid.
    blending:T.CustomBlending, blendSrc:T.OneFactor, blendDst:T.ZeroFactor, blendSrcAlpha:T.OneFactor, blendDstAlpha:T.OneMinusSrcAlphaFactor,
    uniforms:{
      ...T.UniformsUtils.clone(T.UniformsLib.fog), lumps:{ value:lumps() }, shades:{ value:shades.map(c => new T.Color(c)) },
      sun:{ value:new T.Vector3(-.3, .4, -.85) }, sunColor:{ value:new T.Color('#fff2d8') },
      lump:{ value:lump }, deep:{ value:deep }, time:{ value:0 },
      // Flat sides show up to here. The rim has to be gone before they do.
      rim:{ value:Math.sin(Math.PI / fine) * .9 }
    }
  })
  // shine.mjs hands over the sun of the sky.
  material.userData.sky = ['sun', 'sunColor']
  const parts = new Map(), at = new T.Matrix4(), place = new T.Vector3(), size = new T.Vector3(), still = new T.Quaternion()
  for (let i = 0; i < puffs.length; i += 6) {
    const key = Math.floor(puffs[i] / sky) + '/' + Math.floor(puffs[i + 2] / sky)
    if (!parts.has(key)) parts.set(key, [])
    parts.get(key).push(i)
  }
  const root = new T.Group(); root.name = name; root.userData.dynamic = true
  for (const list of parts.values()) {
    const mesh = new T.InstancedMesh(geometry, material, list.length)
    list.forEach((from, i) => mesh.setMatrixAt(i, at.compose(place.fromArray(puffs, from), still, size.fromArray(puffs, from + 3))))
    mesh.name = name; mesh.userData.dynamic = true; mesh.customDepthMaterial = noShadow
    // The heads of the folds stand out from the balls, by .38 of the .17 in the shader.
    mesh.computeBoundingSphere(); mesh.boundingSphere.radius *= 1.07
    root.add(mesh)
  }
  parent.add(root)
  return { root, material, set(time) { material.uniforms.time.value = time * .0075 } }
}

// Low cloud that flows across the deck from one rail to the other, in a few thin
// layers. Between them the ships leave their shadows. `spans` are places round the lap.
// One that ends before it begins, like [.95, .05], runs over the start line.
export function spill(parent, course, spans, { colour = '#ffffff', layers = 3, high = .95, power = .5, name = 'Cloud on the road' } = {}) {
  const position = [], across = [], index = [], base = course.base ?? course
  for (let layer = 0; layer < layers; layer++) for (const [from, to] of spans) {
    const a = from * base.length, long = (to < from ? to + 1 - from : to - from) * base.length, steps = Math.ceil(long / 4)
    if (!(steps > 0)) continue
    for (let i = 0; i <= steps; i++) {
      const f = base.at(a + long * i / steps), h = .28 + (high - .28) * layer / Math.max(1, layers - 1)
      for (const side of [-1, 1]) {
        const p = f.p.clone().addScaledVector(f.right, side * (f.width / 2 - .1)).addScaledVector(f.up, h)
        position.push(p.x, p.y, p.z)
        // Where across, how much there is of it here, and which layer this is.
        across.push(side, Math.max(0, Math.sin(Math.PI * i / steps)) ** .7, layer / layers, a + long * i / steps)
        if (i && side > 0) { const n = position.length / 3; index.push(n - 4, n - 3, n - 2, n - 2, n - 3, n - 1) }
      }
    }
  }
  const geometry = new T.BufferGeometry().setIndex(index)
  geometry.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  geometry.setAttribute('across', new T.Float32BufferAttribute(across, 4))
  const material = new T.ShaderMaterial({
    fog:true, transparent:true, depthWrite:false, side:T.DoubleSide, premultipliedAlpha:true,
    blending:T.CustomBlending, blendSrc:T.OneFactor, blendDst:T.OneMinusSrcAlphaFactor, blendSrcAlpha:T.ZeroFactor, blendDstAlpha:T.OneFactor,
    uniforms:{ ...T.UniformsUtils.clone(T.UniformsLib.fog), lumps:{ value:lumps() }, colour:{ value:new T.Color(colour) }, time:{ value:0 }, power:{ value:power } },
    vertexShader:`attribute vec4 across;varying vec4 vAcross;varying vec3 vSpot;
#include <common>
#include <fog_pars_vertex>
void main(){
 vAcross=across;vec4 spot=modelMatrix*vec4(position,1.);vSpot=spot.xyz;
 vec4 mvPosition=viewMatrix*spot;gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
}`,
    fragmentShader:`uniform highp sampler3D lumps;uniform vec3 colour;uniform float time,power;varying vec4 vAcross;varying vec3 vSpot;
#include <common>
#include <fog_pars_fragment>
void main(){
 // The higher the layer, the less is left of the cloud: only its heads reach up there.
 vec3 q=vec3(vAcross.x*13.-time*3.2,vAcross.w,vAcross.z*5.);
 float big=texture(lumps,q*vec3(.022,.017,.05)+vec3(0.,time*.01,0.)).a,small=texture(lumps,q.yxz*vec3(.071,.09,.11)).a;
 // At the rails it wells up, in the middle of the road it thins out.
 float need=.52+.2*vAcross.z-.2*vAcross.x*vAcross.x,there=smoothstep(need,need+.2,big*.7+small*.3);
 there*=vAcross.y*smoothstep(4.,13.,length(cameraPosition-vSpot));
 float a=there*power;
 vec3 c=colour*(.8+.4*small);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 #include <fog_fragment>
 gl_FragColor=vec4(gl_FragColor.rgb*a,a);
}`
  })
  const mesh = new T.Mesh(geometry, material)
  mesh.name = name; mesh.userData.dynamic = true; mesh.renderOrder = 1
  geometry.computeBoundingSphere()
  parent.add(mesh)
  return { mesh, set(time) { material.uniforms.time.value = time } }
}
