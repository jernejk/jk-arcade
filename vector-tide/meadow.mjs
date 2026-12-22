// Grass that lives: gusts run over it, a shock wave lays it down and it gets up again.
//
//   const field = meadow(parent, places, { tones:[0x9aa04a,0xc9b25c], tall:1.7 })
//   field.set(time, { waves:[{x,z,r,power}], gust:.4 })
//
// `places` is a flat list: x, y, z, size, tone (0 to 1, a place along the tones) for
// each tuft. The caller knows the ground. One draw, nothing to do per tuft and
// frame, and Low and Saver draw a share of it.
//
// `sway()` is the same wind for things that hang: a cape, a banner, hair.
import * as T from './three.mjs'
import { rand } from './tracks.mjs'
import { tune } from './tune.mjs'
import { noShadow, patch, twin } from './unmake.mjs'

// Gusts are long, soft waves that travel. `t` is in seconds.
export const gusts = `
float gustAt(vec2 p,float t){
 float a=sin(p.x*.061+p.y*.043-t*1.05),b=sin(p.x*.023-p.y*.071-t*.63+1.7),c=sin(p.x*.31+p.y*.27-t*2.3);
 return .5+.27*a+.17*b+.06*c;
}`

// Blades with one bend, leaning out from one foot: a tuft and not a fan.
function tuft(random, tall, blades) {
  const position = [], shade = []
  for (let i = 0; i < blades; i++) {
    const turn = i * 2.4 + random() * .8, lean = .2 + .36 * random(), high = tall * (.62 + .5 * random()), wide = tall * (.055 + .03 * random())
    const dx = Math.cos(turn), dz = Math.sin(turn), at = u => [dx * lean * high * u * u, high * u * (1 - .16 * u * lean), dz * lean * high * u * u]
    const [a, b, c] = [0, .55, 1].map(at), side = (p, w) => [[p[0] - dz * w, p[1], p[2] + dx * w], [p[0] + dz * w, p[1], p[2] - dx * w]]
    const [a0, a1] = side(a, wide), [b0, b1] = side(b, wide * .72)
    // Dark at the foot, light at the tip: that is most of what makes grass deep.
    for (const [p, q, r, light] of [[a0, a1, b1, [.5, .5, .92]], [a0, b1, b0, [.5, .92, .92]], [b0, b1, c, [.92, .92, 1.35]]])
      [p, q, r].forEach((v, k) => { position.push(...v); shade.push(light[k], light[k], light[k]) })
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(shade, 3))
  // Normals that look up keep a field one calm surface instead of a thousand
  // flickering slivers.
  geometry.setAttribute('normal', new T.Float32BufferAttribute(position.map((v, i) => i % 3 === 1 ? .94 : v * .3 / tall), 3))
  return geometry
}

export function meadow(parent, places, { tones = [0x8f9c4a, 0xb9ab56, 0x6d8a45], tall = 1.7, blades = 4, wind = [1, 0, .45], bend = .5, seed = 5, name = 'Meadow' } = {}) {
  // A tuft without a size cannot be bent. Leave it out.
  const grown = []
  for (let i = 0; i + 4 < places.length; i += 5) if (places[i + 3] > 0) grown.push(i)
  const count = grown.length, random = rand(seed), geometry = tuft(random, tall, blades)
  const uniforms = {
    grassTime:{ value:0 }, grassWind:{ value:new T.Vector3(...wind).normalize() }, grassBend:{ value:bend }, grassGust:{ value:0 }, grassTall:{ value:tall },
    grassWave:{ value:[new T.Vector4(0, 0, -99, 0), new T.Vector4(0, 0, -99, 0)] }
  }
  const material = patch(new T.MeshLambertMaterial({ vertexColors:true, side:T.DoubleSide }), uniforms, 'meadow', [
    ['vertexShader', 'void main() {', `uniform float grassTime,grassBend,grassGust,grassTall;uniform vec3 grassWind;uniform vec4 grassWave[2];varying float vTip;${gusts}\nvoid main() {`],
    ['fragmentShader', 'void main() {', 'varying float vTip;\nvoid main() {'],
    // Three turns the normal round on the back of a blade. Half of the field would
    // be black: a blade has no back, light goes through it.
    ['fragmentShader', '#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal=normalize(vNormal);'],
    ['fragmentShader', '#include <opaque_fragment>', `
 #if NUM_DIR_LIGHTS>0
  float through=max(0.,-dot(normalize(vViewPosition),directionalLights[0].direction));
  outgoingLight+=diffuseColor.rgb*directionalLights[0].color*through*through*vTip*.34;
 #endif
#include <opaque_fragment>`],
    ['vertexShader', '#include <begin_vertex>', `
 vec3 transformed=position;
 {
  mat4 to=modelMatrix*instanceMatrix;
  vec3 foot=to[3].xyz;
  float size=length(to[0].xyz),up=clamp(position.y/grassTall,0.,1.4),pull=up*up,down=0.,gust=gustAt(foot.xz,grassTime);
  // The wind of the world, plus what a shock pushes out from its middle: hard and
  // sudden at the front, and behind it everything rises again.
  vec3 push=grassWind*(gust-.34+grassGust)*grassBend;
  for(int i=0;i<2;i++){
   vec2 away=foot.xz-grassWave[i].xy;float far=length(away),behind=grassWave[i].z-far;
   float hit=grassWave[i].w*smoothstep(0.,1.2,behind)*exp(-max(behind,0.)*.075);
   push+=vec3(away.x,0.,away.y)/max(far,.01)*hit*1.5;down=max(down,min(1.,hit));
  }
  vec3 local=transpose(mat3(to))*push/(size*size);
  float strength=length(push);
  transformed+=local*size*pull*grassTall;
  transformed.y*=1.-min(.82,strength*strength*.42+.5*down)*min(1.,pull*1.4);
  // Bent grass shows its pale side. That is how one sees wind from far away.
  vTip=min(1.,pull*1.3);
  vColor.rgb*=1.+vTip*(.55*(gust-.5)+.75*down);
 }`]])
  const mesh = new T.InstancedMesh(geometry, material, count), at = new T.Object3D(), tone = new T.Color(), other = new T.Color(), box = new T.Box3(), p = new T.Vector3()
  const palette = tones.map(t => new T.Color(t))
  // Shuffled, so that a share of the list is the same field, only thinner.
  for (let i = count - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [grown[i], grown[j]] = [grown[j], grown[i]] }
  let biggest = 1
  grown.forEach((from, i) => {
    const [x, y, z, size, hue] = places.slice(from, from + 5)
    biggest = Math.max(biggest, size)
    at.position.set(x, y, z); at.rotation.set(0, random() * 6.283, 0); at.scale.setScalar(size); at.updateMatrix(); mesh.setMatrixAt(i, at.matrix)
    const slot = Math.min(palette.length - 1, Math.max(0, hue * (palette.length - 1))), low = Math.floor(slot)
    tone.copy(palette[low]).lerp(other.copy(palette[Math.min(palette.length - 1, low + 1)]), slot - low)
    mesh.setColorAt(i, tone.multiplyScalar(.86 + .28 * random()))
    box.expandByPoint(p.set(x, y, z))
  })
  mesh.name = name; mesh.userData.dynamic = true; mesh.visible = count > 0
  // Two shocks at once throw a tip about five times its height to the side.
  mesh.boundingSphere = box.getBoundingSphere(new T.Sphere()); mesh.boundingSphere.radius += tall * biggest * 6
  mesh.customDepthMaterial = noShadow
  parent.add(mesh)
  return {
    mesh, count,
    // A wave is a ring in the world: its middle, its radius now, and how hard it is.
    set(time, { waves = [], gust = 0 } = {}) {
      uniforms.grassTime.value = time; uniforms.grassGust.value = gust
      uniforms.grassWave.value.forEach((v, i) => { const w = waves[i]; if (w) v.set(w.x, w.z, w.r, w.power); else v.set(0, 0, -99, 0) })
      mesh.count = Math.ceil(count * tune.crowd)
    }
  }
}

// Let the loose part of a mesh move in the wind. `from` and `to` are points in the
// mesh's own space: it is fixed at `from` and moves freely at `to`. The mesh gets a
// material of its own. Set the clock, and how hard it blows, through the result.
//   const cape = sway(mesh, { from:[0,9,0], to:[0,0,-3], wind:[2,0,-1], ripple:.35 })
//   cape.set(time, 1)
export function sway(mesh, { from = [0, 1, 0], to = [0, 0, 0], wind = [1, 0, 0], ripple = .25, beat = 2.4 } = {}) {
  const a = new T.Vector3(...from), way = new T.Vector3(...to).sub(a), long = way.lengthSq() || 1
  const uniforms = {
    swayTime:{ value:0 }, swayPower:{ value:0 }, swayWind:{ value:new T.Vector3(...wind) }, swayRipple:{ value:ripple }, swayBeat:{ value:beat },
    swayFrom:{ value:a }, swayWay:{ value:way.divideScalar(long) }
  }
  // The folds come after the normals are made. Take the light from the slope one sees.
  const folds = mesh.material.isMeshBasicMaterial ? [] : [['fragmentShader', '#include <normal_fragment_begin>', `#include <normal_fragment_begin>
 {vec3 slope=cross(dFdx(vViewPosition),dFdy(vViewPosition));if(dot(slope,slope)>1e-20)normal=normalize(slope);}`]]
  // The wind may blow it out of the space that it takes up when it hangs still. It is
  // small: draw it whenever its owner is there.
  mesh.userData.dynamic = true; mesh.frustumCulled = false
  mesh.material = patch(twin(mesh.material), uniforms, 'sway' + folds.length, [...folds,
    ['vertexShader', 'void main() {', `uniform float swayTime,swayPower,swayRipple,swayBeat;uniform vec3 swayWind,swayFrom,swayWay;${gusts}\nvoid main() {`],
    ['vertexShader', '#include <begin_vertex>', `#include <begin_vertex>
 {
  float free=clamp(dot(position-swayFrom,swayWay),0.,1.3);free*=free;
  vec4 spot=modelMatrix*vec4(position,1.);
  vec3 blow=inverse(mat3(modelMatrix))*swayWind;
  // Two waves run down the cloth, and it swings a little across the wind as well.
  float wave=sin(dot(position,vec3(1.43,2.21,1.17))-swayTime*swayBeat*2.6)+.5*sin(dot(position,vec3(-1.9,.8,1.3))-swayTime*swayBeat*1.7);
  transformed+=blow*free*swayPower*(gustAt(spot.xz,swayTime*1.7)+swayRipple*wave);
  transformed+=normalize(cross(blow,vec3(.02,1.,.05))+1e-4)*length(blow)*free*swayPower*swayRipple*.5*wave;
 }`]])
  return { uniforms, set(time, power = 1) { uniforms.swayTime.value = time; uniforms.swayPower.value = power } }
}
