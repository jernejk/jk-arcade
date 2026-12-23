// Things that come apart: a figure, a ship or a whole army crumbles into flakes
// that glow for a moment and ride away on the wind. Backwards it is a return.
//
// The body is neither moved nor faded. A front runs through it, against the wind,
// and what the front has passed is no longer drawn. The rim it leaves glows like
// burning paper. Each crumb that goes is picked up by a flake that starts right
// there, in the same colour.
//
//   const going = unmake(group, { wind:[9,3,-4], flakes:900 })
//   going.set(u, time)            // 0 whole … 1 gone, and the last flake with it
//
// For a crowd, see `unmake` and `gone()` in crowd.mjs. Everything is a function of
// u: it can be sought to any moment, stand still half way or run backwards.
import * as T from './three.mjs'
import { rand } from './tracks.mjs'
import { flareValue, tune } from './tune.mjs'

// ── What the shaders share ────────────────────────────────────────────────
// Before this text comes a line for each of these, because a body on its own and
// a figure in a crowd know their place in different ways:
//   UN_TO     the matrix that leads to the world
//   UN_GRIT   a point that stays glued to the surface, in units of the body
//   UN_GONE   how far it is, 0 to 1 + life
//   UN_ALONG  when the front gets to a point of the body, 0 to 1
const crumbs = `
uniform float unFine,unRough;
float unHash(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float unNoise(vec3 p){
 vec3 i=floor(p),f=p-i;vec2 o=vec2(0.,1.);f=f*f*(3.-2.*f);
 return mix(mix(mix(unHash(i),unHash(i+o.yxx),f.x),mix(unHash(i+o.xyx),unHash(i+o.yyx),f.x),f.y),
  mix(mix(unHash(i+o.xxy),unHash(i+o.yxy),f.x),mix(unHash(i+o.xyy),unHash(i+o.yyy),f.x),f.y),f.z);
}
// It goes the way paper burns: holes open, run into each other and leave bridges.
float unGrain(vec3 p){return smoothstep(.1,.9,.62*unNoise(p*.85+57.)+.38*unNoise(p*2.3+11.));}
float unGate(vec3 grit,float along){return mix(clamp(along,0.,1.),unGrain(grit*unFine),unRough);}`

export const bodyVertex = `varying vec4 vUn;varying float vUnGone;uniform vec4 unWay;uniform mat4 unBack;`
export const bodyPlace = `
 vUn=vec4(UN_GRIT*length(mat3(UN_TO)[0]),UN_ALONG(transformed,UN_TO));vUnGone=UN_GONE;`
export const bodyFragment = `varying vec4 vUn;varying float vUnGone;uniform vec3 unEmber,unAsh;uniform float unBurn;${crumbs}`
// Whole, it looks as it always did. Coming apart, it is a hollow shell: dry and grey
// just ahead of the front, with a thin hot rim, and a red glow inside. A cloth that
// has two sides anyway (UN_SHEET) stays the same cloth on both.
export const bodyLight = `
 #ifndef UN_SHEET
  if(vUnGone<=0.&&!gl_FrontFacing)discard;
 #endif
 if(vUnGone>0.){
  float rest=(unGate(vUn.xyz,vUn.w)-vUnGone)/unRough;
  if(rest<0.)discard;
  float on=smoothstep(0.,.06,vUnGone),hot=1.-smoothstep(.0,.16,rest),dry=1.-smoothstep(0.,.6,rest);
  #ifndef UN_SHEET
   if(!gl_FrontFacing)outgoingLight=unAsh*.12+unEmber*unBurn*(.05+.3*dry*dry);
  #endif
  outgoingLight=mix(outgoingLight,unAsh*(.16+.8*dot(outgoingLight,vec3(.3,.5,.2))),.8*dry*on);
  outgoingLight+=unEmber*unBurn*(1.7*hot*hot*hot+.07*dry)*on;
 }
`
export const bodyShade = `
 if(vUnGone>0.&&unGate(vUn.xyz,vUn.w)<vUnGone)discard;`

// A flake: three corners that share one seat on the body. UN_SEAT and UN_FACE say
// where that seat is now and which way it looks.
export const flakeVertex = `
attribute vec4 chip;
uniform vec4 unWay;uniform mat4 unBack;uniform vec3 unWind;uniform float unLife,unSize,unSwirl;
varying float vUnHeat,vUnAge;varying vec2 vUnAt;
vec3 unSpot,unLook;
${crumbs}
vec3 unTurn(vec3 v,vec3 k,float a){float c=cos(a),s=sin(a);return v*c+cross(k,v)*s+k*dot(k,v)*(1.-c);}`
export const flakeFly = `
 {
  mat4 to=UN_TO;mat3 turn=mat3(to);
  vec3 seat=UN_SEAT,face=normalize(UN_FACE),place=(to*vec4(seat,1.)).xyz;
  float size=length(turn[0]),age=(UN_GONE-unGate(UN_GRIT*size,UN_ALONG(seat,to)))/unLife;
  unSpot=vec3(0.);unLook=face;vUnAge=age;vUnHeat=0.;vUnAt=chip.xy;
  if(UN_GONE>0.&&age>0.&&age<1.){
   vec3 axis=normalize(vec3(chip.z-.5,chip.w-.47,fract(chip.z*7.+chip.w*3.)-.52));
   float spin=age*(3.+11.*chip.w),run=age*age*(1.7-.7*age),gust=dot(place,vec3(.19,.27,.15));
   // The wind takes hold slowly. Neighbours ride the same gust, and that draws
   // strands in the air instead of an even cloud.
   vec3 drift=unWind*run*(.55+.8*chip.z)
    +vec3(sin(gust+age*4.),.75*sin(gust*1.7+age*3.4+2.),cos(gust*1.2-age*3.7))*unSwirl*age*(.6+.4*chip.w);
   vec3 a=normalize(cross(face,abs(face.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),b=cross(face,a);
   // Every third one is a spark: small, and it glows for most of the way.
   float spark=step(.66,fract(chip.z*5.3+chip.w*2.1)),big=unSize*mix(.5+.85*chip.w,.44,spark)*pow(1.-age,.55)*smoothstep(0.,.04,age);
   unLook=unTurn(face,axis,spin);
   unSpot=seat+unTurn(a*chip.x+b*chip.y,axis,spin)*big/size+inverse(turn)*drift;
   vUnHeat=mix(1.-smoothstep(.03,.3,age),2.6-1.9*smoothstep(.3,.95,age),spark);
  }
 }`
export const flakeFragment = `varying float vUnHeat,vUnAge;varying vec2 vUnAt;uniform vec3 unEmber,unAsh;uniform float unBurn;`
// A flake burns along its three edges and is ash in the middle. A spark burns all over.
export const flakeLight = `
 {
  float edge=min(min(dot(vUnAt-vec2(-.5,-.34),vec2(-.0565,.9984)),dot(vUnAt-vec2(.56,-.28),vec2(-.8235,-.5673))),dot(vUnAt-vec2(-.06,.62),vec2(.9091,-.4167)));
  float rim=1.-smoothstep(0.,.15,edge),spark=smoothstep(1.,1.2,vUnHeat+.35);
  outgoingLight=mix(outgoingLight,unAsh*(.22+.9*dot(outgoingLight,vec3(.3,.5,.2))),.75*smoothstep(.02,.3,vUnAge));
  outgoingLight+=unEmber*unBurn*vUnHeat*mix(.1+1.3*rim*rim,.8,spark);
 }
`

// ── What it is made of ────────────────────────────────────────────────────
//   wind    metres a flake flies, and where to
//   crumb   the size of a crumb in metres, and rough: how ragged the front is, 0 to 1
//   size    of a flake, life: how long it flies, as a share of the whole
export function going({ wind = [9, 3, -4], ember = '#ff7a2e', ash = 0x5f525c, crumb = .6, size = crumb * .8, rough = .4, life = .6, swirl = 2.6 } = {}) {
  const blow = new T.Vector3(...wind)
  // The shaders divide by these three. A front without any grain would also have no
  // rim that glows, so the straightest one is still a little ragged.
  crumb = Math.max(.01, crumb); life = Math.max(.02, life); rough = Math.min(1, Math.max(.02, rough))
  // Without a wind the front needs a way to run all the same.
  if (!blow.lengthSq()) blow.set(0, 1e-3, 0)
  return {
    life,
    uniforms:{
      unGone:{ value:0 }, unWay:{ value:new T.Vector4(...blow.clone().normalize().negate().toArray(), 0) }, unBack:{ value:new T.Matrix4() },
      unWind:{ value:blow }, unFine:{ value:1 / crumb }, unRough:{ value:rough }, unLife:{ value:life }, unSize:{ value:size }, unSwirl:{ value:swirl },
      unEmber:{ value:new T.Color(ember) }, unAsh:{ value:new T.Color(ash) }, unBurn:flareValue
    }
  }
}

// Scatter seats over the faces of a body, evenly by area. `carry` names what else
// of a corner goes along with its flake.
const corners = [[-.5, -.34], [.56, -.28], [-.06, .62]]
export function chips(body, count, seed = 7, carry = ['color']) {
  const { index, attributes } = body, { position, normal } = attributes, random = rand(seed)
  const n = (index ? index.count : position.count) / 3, corner = i => index ? index.getX(i) : i
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), areas = [], at = new T.Vector3()
  let sum = 0
  for (let i = 0; i < n; i++) {
    a.fromBufferAttribute(position, corner(i * 3)); b.fromBufferAttribute(position, corner(i * 3 + 1)); c.fromBufferAttribute(position, corner(i * 3 + 2))
    areas.push(sum += b.sub(a).cross(c.sub(a)).length() / 2)
  }
  const lists = { position:[], normal:[], chip:[], ...Object.fromEntries(carry.map(key => [key, []])) }
  // In no order, so that a share of the list still covers the whole body.
  const order = Array.from({ length:sum > 0 ? count : 0 }, (_, i) => i)
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]] }
  for (const k of order) {
    const goal = (k + random()) / count * sum
    let low = 0, high = n - 1
    while (low < high) { const mid = low + high >> 1; if (areas[mid] < goal) low = mid + 1; else high = mid }
    const [i, j, l] = [0, 1, 2].map(o => corner(low * 3 + o)), root = Math.sqrt(random()), side = random()
    at.set(0, 0, 0).addScaledVector(a.fromBufferAttribute(position, i), 1 - root)
      .addScaledVector(b.fromBufferAttribute(position, j), root * (1 - side)).addScaledVector(c.fromBufferAttribute(position, l), root * side)
    const seeds = [random(), random()]
    for (const [x, y] of corners) {
      lists.position.push(at.x, at.y, at.z); lists.normal.push(normal.getX(i), normal.getY(i), normal.getZ(i)); lists.chip.push(x, y, ...seeds)
      for (const key of carry) for (let o = 0; o < attributes[key].itemSize; o++) lists[key].push(attributes[key].getComponent(i, o))
    }
  }
  const geometry = new T.BufferGeometry()
  for (const [key, list] of Object.entries(lists)) geometry.setAttribute(key, new T.Float32BufferAttribute(list, key === 'chip' ? 4 : attributes[key].itemSize))
  return geometry
}

// ── One body ──────────────────────────────────────────────────────────────
const alone = `
#define UN_TO modelMatrix
#define UN_SEAT position
#define UN_FACE normal
#define UN_GRIT position
#define UN_GONE unGone
#define UN_ALONG(p,to) dot(vec4((unBack*(to*vec4(p,1.))).xyz,1.),unWay)
uniform float unGone;
`
// A copy that also keeps what somebody else has done to its shader. Three's own
// clone() forgets that.
export function twin(material) {
  const copy = material.clone()
  if (material.onBeforeCompile !== T.Material.prototype.onBeforeCompile) {
    copy.onBeforeCompile = material.onBeforeCompile
    copy.customProgramCacheKey = material.customProgramCacheKey
  }
  return copy
}
// Add lines to a shader, after whatever its material does already.
//   change: [['vertexShader', 'text to find', 'text to put there'], …]
export function patch(material, uniforms, key, change) {
  const before = material.onBeforeCompile, plain = before === T.Material.prototype.onBeforeCompile
  const base = plain ? '' : material.customProgramCacheKey() + '|'
  material.onBeforeCompile = function (shader, renderer) {
    if (!plain) before.call(this, shader, renderer)
    Object.assign(shader.uniforms, uniforms)
    for (const [stage, from, to] of change) {
      if (!shader[stage].includes(from)) throw Error(`${key}: the shader has no ${from}`)
      shader[stage] = shader[stage].replace(from, () => to)
    }
  }
  material.customProgramCacheKey = () => base + key
  return material
}
const body = (material, uniforms, sheet) => patch(material, uniforms, sheet ? 'unmake-sheet' : 'unmake', [
  ['vertexShader', 'void main() {', alone + bodyVertex + '\nvoid main() {'],
  ['vertexShader', '#include <begin_vertex>', '#include <begin_vertex>' + bodyPlace],
  ['fragmentShader', 'void main() {', (sheet ? '#define UN_SHEET\n' : '') + bodyFragment + '\nvoid main() {'],
  ['fragmentShader', '#include <opaque_fragment>', bodyLight + '#include <opaque_fragment>']])
const shade = uniforms => patch(new T.MeshDepthMaterial({ depthPacking:T.RGBADepthPacking, colorWrite:false }), uniforms, 'unmake-depth', [
  ['vertexShader', 'void main() {', alone + bodyVertex + '\nvoid main() {'],
  ['vertexShader', '#include <begin_vertex>', '#include <begin_vertex>' + bodyPlace],
  ['fragmentShader', 'void main() {', bodyFragment + '\nvoid main() {' + bodyShade]])
const flake = uniforms => patch(new T.MeshLambertMaterial({ vertexColors:true, side:T.DoubleSide }), uniforms, 'unmake-flakes', [
  ['vertexShader', 'void main() {', alone + flakeVertex + '\nvoid main() {' + flakeFly],
  ['vertexShader', '#include <beginnormal_vertex>', 'vec3 objectNormal=unLook;'],
  ['vertexShader', '#include <begin_vertex>', 'vec3 transformed=unSpot;'],
  ['fragmentShader', 'void main() {', flakeFragment + '\nvoid main() {'],
  ['fragmentShader', '#include <opaque_fragment>', flakeLight + '#include <opaque_fragment>']])
// Flakes are small and many. Their shadows would be specks that nobody can place. All
// scenes share this one, so none of them takes it along when it goes.
export const noShadow = Object.assign(new T.MeshDepthMaterial(), { dispose() {} })

// Call it while the scene is being built, before the renderer dresses it.
export function unmake(root, { flakes = 900, seed = 7, ...rest } = {}) {
  const { life, uniforms } = going(rest), parts = [], loose = [], box = new T.Box3(), at = new T.Vector3(), scale = new T.Vector3()
  // Merged into the scenery it could not go anywhere.
  root.userData.dynamic = true
  root.updateWorldMatrix(true, true)
  const back = uniforms.unBack.value.copy(root.matrixWorld).invert(), to = new T.Matrix4()
  root.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.material.transparent && o.geometry.attributes.color) parts.push(o) })
  const areas = parts.map(({ geometry, matrixWorld }) => {
    const { position } = geometry.attributes, { index } = geometry, [a, b, c] = [new T.Vector3(), new T.Vector3(), new T.Vector3()]
    to.multiplyMatrices(back, matrixWorld)
    for (let i = 0; i < position.count; i++) box.expandByPoint(at.fromBufferAttribute(position, i).applyMatrix4(to))
    let sum = 0
    for (let i = 0, n = index ? index.count : position.count; i + 2 < n; i += 3) {
      const [j, k, l] = [0, 1, 2].map(o => index ? index.getX(i + o) : i + o)
      a.fromBufferAttribute(position, j); b.fromBufferAttribute(position, k); c.fromBufferAttribute(position, l)
      sum += b.sub(a).cross(c.sub(a)).length() / 2
    }
    return sum * scale.setFromMatrixScale(matrixWorld).x ** 2
  })
  const all = areas.reduce((a, b) => a + b, 0) || 1, dust = flake(uniforms)
  parts.forEach((o, i) => {
    o.material = body(twin(o.material), uniforms, o.material.side === T.DoubleSide); o.material.side = T.DoubleSide
    o.customDepthMaterial = shade(uniforms); o.castShadow = true
    const n = Math.round(flakes * areas[i] / all)
    if (!n) return
    if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals()
    const mesh = new T.Mesh(chips(o.geometry, n, seed + i), dust)
    mesh.name = 'Flakes'; mesh.visible = false; mesh.frustumCulled = false
    mesh.userData.dynamic = mesh.userData.opticalOnly = true; mesh.raycast = () => {}
    mesh.customDepthMaterial = noShadow
    mesh.userData.flakes = n
    o.add(mesh); loose.push(mesh)
  })
  const centre = box.getCenter(new T.Vector3()), half = box.getSize(new T.Vector3()).multiplyScalar(.5), way = new T.Vector3()
  return {
    parts, flakes:loose, uniforms,
    set(u, time = 1) {
      const gone = uniforms.unGone.value = u > 0 ? Math.min(u, 1) * (1 + life) : 0, fly = gone > 0 && u < 1 && time !== 0
      for (const mesh of loose) {
        mesh.visible = fly
        if (fly) mesh.geometry.setDrawRange(0, 3 * Math.ceil(mesh.userData.flakes * tune.crowd))
      }
      if (!gone) return
      // The body may have moved. Ask again how it lies in the wind.
      root.updateWorldMatrix(true, false)
      back.copy(root.matrixWorld).invert()
      way.copy(uniforms.unWind.value).transformDirection(back).negate()
      const reach = Math.max(1e-4, Math.abs(way.x) * half.x + Math.abs(way.y) * half.y + Math.abs(way.z) * half.z)
      uniforms.unWay.value.set(way.x, way.y, way.z, reach - way.dot(centre)).divideScalar(2 * reach)
    }
  }
}
