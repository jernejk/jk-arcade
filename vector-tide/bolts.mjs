// Arcs of energy: lightning between two clouds, a beam of power, sparks from hand
// to hand. Any number of them is one draw.
//
//   const arcs = bolts(parent, 24, { core:'#ffffff', body:'#8fd0ff', edge:'#3a53ff' })
//   arcs.begin()
//   arcs.put(ax,ay,az, bx,by,bz, { width:.5, power:1, seed:3, sway:.12, fork:1, run:1 })
//   arcs.end(time)
//
// An arc never jumps to a new shape and never blinks: it writhes, and light runs
// along it. That is what plasma looks like in slow motion, and it is kinder to eyes
// than a strobe. The shape depends on time, seed and the two ends only.
import * as T from './three.mjs'
import { flareValue } from './tune.mjs'

const knots = 26, strands = 3
// A ribbon for the arc and two for its forks: along 0 to 1, side -1 or 1, strand.
function ribbon() {
  const position = [], index = []
  for (let s = 0; s < strands; s++) for (let i = 0; i <= knots; i++) {
    const at = position.length / 3
    for (const side of [-1, 1]) position.push(i / knots, side, s)
    if (i < knots) index.push(at, at + 1, at + 2, at + 2, at + 1, at + 3)
  }
  const strip = new T.InstancedBufferGeometry()
  strip.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  strip.setIndex(index)
  return strip
}
// How many states a knot goes through in a second, one flowing into the next, and
// how many pulses of light pass a point of the arc.
export const pace = { writhe:2.2, run:.9 }

const vertexShader = `
attribute vec4 from,to,mood;attribute float sag;
uniform float time,tall;
varying vec2 vAt;varying float vPower,vRun,vSeed,vFar;
float hash(float n){return fract(sin(n*12.9898)*43758.5453);}
float state(float knot,float t){float j=floor(t),f=fract(t);f=f*f*(3.-2.*f);return mix(hash(knot+j*7.31),hash(knot+(j+1.)*7.31),f)-.5;}
// Straight from knot to knot, like a real discharge, and smooth in time.
float jag(float x,float seed,float t){float j=floor(x);return mix(state(j+seed,t),state(j+1.+seed,t),x-j);}
vec3 along(float u,float strand,vec3 a,vec3 b,vec3 side,vec3 up,float reach){
 float base=mood.z*37.,arm=base+strand*11.,sway=mood.w*reach,t=time*${pace.writhe.toFixed(2)},v=u;
 // A fork leaves the arc somewhere in its first half and goes part of the way.
 if(strand>.5){float start=.18+.42*hash(arm+3.);v=start+u*(.98-start)*.62;}
 float hold=min(1.,min(v,1.-v)*7.);
 vec3 p=mix(a,b,v);
 p+=(side*jag(v*9.,base+1.,t+mood.z*5.)+up*jag(v*9.,base+53.,t+mood.z*9.))*sway*hold*1.5;
 p+=(side*jag(v*23.,base+91.,t+mood.z*3.)+up*jag(v*23.,base+17.,t+mood.z))*sway*hold*.5;
 p.y-=sag*4.*v*(1.-v)*reach;
 if(strand>.5){
  float turn=hash(arm+8.)*6.283;
  p+=(side*cos(turn)+up*sin(turn))*u*(1.1-.35*u)*sway*(1.5+hash(arm))
    +(side*jag(u*8.,arm+5.,t)+up*jag(u*8.,arm+29.,t))*sway*min(1.,u*5.)*.6;
 }
 return p;
}
void main(){
 float u=position.x,strand=position.z;
 if(to.w<=0.||(strand>.5&&(mood.x<strand-.5||mood.w<=0.))){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec3 a=(modelMatrix*vec4(from.xyz,1.)).xyz,b=(modelMatrix*vec4(to.xyz,1.)).xyz,way=b-a;
 float reach=max(length(way),.001);way/=reach;
 vec3 side=normalize(cross(way,abs(way.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),up=cross(side,way);
 vec3 go=mat3(viewMatrix)*(along(min(1.,u+.012),strand,a,b,side,up,reach)-along(max(0.,u-.012),strand,a,b,side,up,reach));
 vec4 mv=viewMatrix*vec4(along(u,strand,a,b,side,up,reach),1.);
 float d=length(mv.xyz),pixel=2.*d/(projectionMatrix[1][1]*tall);
 vec2 across=normalize(vec2(-go.y,go.x)+vec2(1e-5,0.));
 // A fork tapers off, and so do the last centimetres of an arc.
 float slim=strand>.5?.5*(1.-u):.5+.5*smoothstep(0.,.05,min(u,1.-u));
 mv.xy+=across*position.y*max(from.w*slim,pixel*1.6);
 vAt=vec2(u,position.y);vPower=to.w*(strand>.5?.62*(1.-u*u):1.)*min(1.,from.w*slim/(pixel*.8));
 vRun=mood.y;vSeed=mood.z;vFar=d;
 gl_Position=projectionMatrix*mv;
}`
const fragmentShader = `
uniform vec3 core,body,edge;uniform float time,burn,fogDensity;
varying vec2 vAt;varying float vPower,vRun,vSeed,vFar;
void main(){
 float e=abs(vAt.y),near=max(0.,1.-e);
 float beat=fract(vAt.x*1.4-time*${pace.run.toFixed(2)}+vSeed*3.7),run=mix(1.,.72+.75*smoothstep(0.,.12,beat)*(1.-smoothstep(.12,.7,beat)),vRun);
 float hot=1.-smoothstep(.05,.2,e),mid=1.-smoothstep(.12,.55,e),glow=near*near*near;
 vec3 c=core*hot*1.15+body*mid*.8+edge*glow*.62;
 float k=vPower*run,fade=exp(-fogDensity*fogDensity*vFar*vFar*.35);
 // Alpha hides a share of what is behind, or an arc in front of a bright sky would
 // only bleach it.
 gl_FragColor=vec4(c*k*burn*fade,min(1.,(hot*.95+mid*.4+glow*.12)*k)*fade);
 #include <colorspace_fragment>
}`

export function bolts(parent, count, { core = '#ffffff', body = '#86ccff', edge = '#3652ff', name = 'Arcs of light' } = {}) {
  const geometry = ribbon()
  const lists = [['from', 4], ['to', 4], ['mood', 4], ['sag', 1]].map(([key, size]) => {
    const list = new T.InstancedBufferAttribute(new Float32Array(count * size), size)
    list.setUsage(T.DynamicDrawUsage); geometry.setAttribute(key, list)
    return list
  })
  const [from, to, mood, hang] = lists
  const uniforms = {
    time:{ value:0 }, tall:{ value:800 }, burn:flareValue, fogDensity:{ value:0 },
    core:{ value:new T.Color(core) }, body:{ value:new T.Color(body) }, edge:{ value:new T.Color(edge) }
  }
  const mesh = new T.Mesh(geometry, new T.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent:true, depthWrite:false, premultipliedAlpha:true, side:T.DoubleSide }))
  mesh.name = name; mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 114
  mesh.userData.dynamic = mesh.userData.opticalOnly = true; mesh.raycast = () => {}
  mesh.onBeforeRender = (renderer, scene) => { uniforms.fogDensity.value = scene.fog?.density ?? 0 }
  parent.add(mesh)
  let n = 0
  return {
    mesh,
    begin() { n = 0 },
    // From here to there, in the parent's own space. `power` 0 to 1.5, `sway` how
    // far it strays as a share of its length (0 is a straight beam), `fork` how many
    // side arms (0 to 2), `run` how clearly light runs along it, `sag` how far it hangs.
    put(ax, ay, az, bx, by, bz, { width = .4, power = 1, seed = 0, sway = .1, fork = 0, run = 1, sag = 0 } = {}) {
      // An arc from a point to itself has no direction, and a shader no answer to that.
      if (n >= count || !(power > 0) || !(Math.hypot(bx - ax, by - ay, bz - az) > 1e-3)) return false
      from.setXYZW(n, ax, ay, az, width); to.setXYZW(n, bx, by, bz, power)
      mood.setXYZW(n, fork, run, seed % 97 / 97, sway); hang.setX(n, sag)
      n++
      return true
    },
    end(time) {
      mesh.visible = n > 0; geometry.instanceCount = n
      if (!n) return
      uniforms.time.value = time; uniforms.tall.value = typeof innerHeight === 'number' ? innerHeight : 800
      for (const list of lists) { list.clearUpdateRanges(); list.addUpdateRange(0, n * list.itemSize); list.needsUpdate = true }
    }
  }
}
