// A dome of light made of facets. Each one breathes in its own time, bands of
// light climb over them, and the rim and the foot burn. When it breaks, the break
// starts where the dome was hit: facet after facet comes loose, tumbles and dies.
import * as T from './three.mjs'
import { glowValue } from './tune.mjs'

// A dome of radius 1 that stands on y = 0. Scale and place the mesh as you like.
// `hit` is where on the dome the blow lands.
//   uniforms.shatter  0 whole, 1 gone      uniforms.fade  0 off, 1 on
export function shell({ detail = 3, hit = [0, .43, .9], core = '#f0f6ff', body = '#6fa8ff', edge = '#3f3fd8', name = 'Shield of light' } = {}) {
  const ball = new T.IcosahedronGeometry(1, detail).attributes.position, position = [], mid = [], corner = [], seed = []
  const at = [new T.Vector3(), new T.Vector3(), new T.Vector3()], middle = new T.Vector3()
  for (let i = 0; i < ball.count; i += 3) {
    at.forEach((p, j) => p.fromBufferAttribute(ball, i + j))
    if (Math.max(...at.map(p => p.y)) <= .001) continue
    middle.set(0, 0, 0); for (const p of at) middle.addScaledVector(p, 1 / 3)
    const mark = i / 3 * .618 % 1
    at.forEach((p, j) => {
      position.push(...p.toArray()); mid.push(...middle.toArray()); seed.push(mark)
      corner.push(+(j === 0), +(j === 1), +(j === 2))
    })
  }
  const geometry = new T.BufferGeometry()
  for (const [key, list, size] of [['position', position, 3], ['mid', mid, 3], ['corner', corner, 3], ['seed', seed, 1]])
    geometry.setAttribute(key, new T.Float32BufferAttribute(list, size))
  // Loose facets fly further out than the dome reaches.
  geometry.boundingSphere = new T.Sphere(new T.Vector3(0, .3, 0), 1.7)
  const material = new T.ShaderMaterial({
    fog:true, transparent:true, depthWrite:false, side:T.DoubleSide, premultipliedAlpha:true,
    uniforms:{
      ...T.UniformsUtils.clone(T.UniformsLib.fog), time:{ value:0 }, shatter:{ value:0 }, fade:{ value:1 }, burn:glowValue,
      hit:{ value:new T.Vector3(...hit) }, core:{ value:new T.Color(core) }, body:{ value:new T.Color(body) }, edge:{ value:new T.Color(edge) }
    },
    vertexShader:`
attribute vec3 mid,corner;attribute float seed;
uniform float shatter;uniform vec3 hit;
varying vec3 vCorner,vShell,vPlace,vOut;varying float vSeed,vLoose,vFar;
void main(){
 float loose=clamp((shatter*2.35-distance(mid,hit)-.14*seed)/.42,0.,1.);
 vec3 p=position-mid,axis=normalize(cross(mid,vec3(seed-.5,.31,.47-seed)));
 float a=loose*loose*(2.+5.*seed),c=cos(a),s=sin(a);
 p=p*c+cross(axis,p)*s+axis*dot(axis,p)*(1.-c);
 p=mid+p*(1.-loose*loose)+mid*loose*(.08+.42*seed)-vec3(0.,.3*loose*loose,0.);
 vCorner=corner;vShell=position;vSeed=seed;vLoose=loose;
 vec4 world=modelMatrix*vec4(p,1.);vPlace=world.xyz;
 // The dome may be stretched, so take the normal of the stretched one.
 vOut=normalize(transpose(inverse(mat3(modelMatrix)))*position);
 vec4 view=viewMatrix*world;vFar=-view.z;gl_Position=projectionMatrix*view;
}`,
    fragmentShader:`
uniform vec3 core,body,edge;uniform float time,fade,burn,fogDensity;
varying vec3 vCorner,vShell,vPlace,vOut;varying float vSeed,vLoose,vFar;
void main(){
 float e=min(vCorner.x,min(vCorner.y,vCorner.z)),w=fwidth(e);
 if(vShell.y<0.||vLoose>=1.)discard;
 float line=1.-smoothstep(w*.4,w*1.8,e),glow=exp(-e*15.);
 float rim=1.-abs(dot(normalize(vOut),normalize(cameraPosition-vPlace)));rim*=rim*rim;
 float breath=.5+.5*sin(time*(.55+.9*vSeed)+vSeed*61.);breath*=breath;breath*=breath;
 float climb=fract(vShell.y*1.35-time*.13+vSeed*.05),band=smoothstep(0.,.06,climb)*(1.-smoothstep(.06,.42,climb));
 float foot=exp(-vShell.y*17.);
 // It hides as much as it shines: light that is only added turns white in front
 // of a bright sky.
 float hide=clamp(.05+.6*rim+.1*breath+.08*band+.45*foot,0.,.86);
 vec3 c=mix(edge,body,clamp(.25+rim+.6*band+foot,0.,1.))*hide*.8;
 c+=body*(line*.2+glow*.09+band*line*.35)+core*(line*(band*.3+foot*.55+rim*.35)+foot*foot*.4);
 // A facet flares up as it comes loose.
 float flare=smoothstep(0.,.1,vLoose)*(1.-vLoose*vLoose);
 c=mix(c,body*(.5+.5*glow)+core*(line*.9+.35*glow*glow),flare*.8);hide=mix(hide,.72,flare*.8);
 float air=exp(-fogDensity*fogDensity*vFar*vFar),on=fade*air;
 gl_FragColor=vec4(c*on*mix(1.,burn,.7),hide*on);
 #include <colorspace_fragment>
}`
  })
  const mesh = new T.Mesh(geometry, material)
  mesh.name = name; mesh.userData.dynamic = true; mesh.renderOrder = 2
  return mesh
}
