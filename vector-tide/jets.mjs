// Plasma: the flames under a floating town, a landing ship or a forge, and the
// pool of light where they hit the ground. Drawn with additive light and moved by
// a shader, so a whole ring of engines is one draw call.
import * as T from './three.mjs'
import { flareValue } from './tune.mjs'

const noise = `
float jetHash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float jetNoise(vec2 p){vec2 j=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(jetHash(j),jetHash(j+vec2(1,0)),f.x),mix(jetHash(j+vec2(0,1)),jetHash(j+vec2(1)),f.x),f.y);}`
// Light fades into the haze. It never turns into the colour of the haze.
const fog = `uniform float fogDensity;varying float vFar;
float clearAir(){return exp(-fogDensity*fogDensity*vFar*vFar);}`

// The colour is added and alpha says how much of the background it hides: pure
// addition would turn every flame white in front of a bright sky.
function glowing(vertexShader, fragmentShader, uniforms) {
  return new T.ShaderMaterial({
    vertexShader, fragmentShader, fog:true, transparent:true, depthWrite:false, side:T.DoubleSide, premultipliedAlpha:true,
    // Three keeps the fog values up to date for a material that asks for fog.
    uniforms:{ ...T.UniformsUtils.clone(T.UniformsLib.fog), time:{ value:0 }, power:{ value:1 }, burn:flareValue, ...uniforms }
  })
}
const tint = value => ({ value:new T.Color(value) })

// How many cells of noise run past a fixed point each second. Light and dark take
// turns from cell to cell, so two of them make one pulse, and nothing in this game
// pulses more than three times a second. Longer streaks look faster, not a higher
// number here.
export const pace = { slow:2.7, fast:5.2, boil:2.1 }
const [slow, fast, boil] = [pace.slow, pace.fast, pace.boil].map(v => v.toFixed(2))

// The outline of a flame: wide at the mouth, a slim waist, then a tail that frays.
// The shader draws it on a card `card` times as wide as the engine.
const card = 2.3, outline = { tail:.17, lip:.25, neck:.13, waist:.17, fall:3.4, slim:.42 }
// How far from its axis a flame still shows, as a multiple of its radius. u runs
// from the mouth to the tip. What must not touch a flame has to stay outside this.
export function reach(u) {
  const { tail, lip, neck, waist, fall, slim } = outline, t = Math.min(1, u / neck)
  const wide = (tail + lip * (1 - t * t * (3 - 2 * t)) + waist * Math.exp(-u * fall)) * (1 - slim * u) * (1 + .55 * u)
  return card * Math.min(1, 1.7 * wide)
}

// A list of flames: { from:[x,y,z], to:[x,y,z], radius, out }. The flame leaves `from`
// and dies away at `to`. Set `power` between 0 (off) and 1 (full thrust). While `spent`
// goes from 0 to 1, every flame coughs once and goes out when it gets to its own `out`.
export function jets(list, { core = '#f4fdff', body = '#6fdcff', edge = '#1f5cff', name = 'Plasma jets' } = {}) {
  const quad = new Float32Array([0,0,0, 1,0,0, 1,1,0, 0,1,0, 0,0,1, 1,0,1, 1,1,1, 0,1,1])
  const geometry = new T.InstancedBufferGeometry()
  geometry.setAttribute('position', new T.BufferAttribute(quad, 3))
  geometry.setIndex([0,1,2, 0,2,3, 4,5,6, 4,6,7])
  const from = [], along = [], shape = [], box = new T.Box3()
  list.forEach((jet, i) => {
    from.push(...jet.from); along.push(...jet.to.map((v, c) => v - jet.from[c]))
    shape.push(jet.radius, jet.seed ?? (i * .618) % 1, jet.out ?? 9)
    for (const end of [jet.from, jet.to]) box.expandByPoint(new T.Vector3(...end))
  })
  geometry.setAttribute('from', new T.InstancedBufferAttribute(new Float32Array(from), 3))
  geometry.setAttribute('along', new T.InstancedBufferAttribute(new Float32Array(along), 3))
  geometry.setAttribute('shape', new T.InstancedBufferAttribute(new Float32Array(shape), 3))
  geometry.instanceCount = list.length
  geometry.boundingBox = box.expandByScalar(Math.max(...list.map(jet => jet.radius)) * 4)
  geometry.boundingSphere = box.getBoundingSphere(new T.Sphere())
  const material = glowing(`
   attribute vec3 from,along,shape;
   uniform float power,spent;
   varying vec3 vAt;varying float vSeed,vFar,vPower;
   void main(){
    float left=spent-shape.z;
    vPower=power*(1.-.7*smoothstep(-.24,-.17,left)+.5*smoothstep(-.15,-.08,left)-.8*smoothstep(-.05,0.,left));
    vec3 base=(modelMatrix*vec4(from,1.)).xyz,axis=mat3(modelMatrix)*along;
    float size=length(axis),wide=shape.x*size/max(length(along),.001);axis/=size;
    vec3 eye=cameraPosition-base,side=cross(axis,eye);
    side/=max(length(side),.001);
    vec3 up=normalize(cross(eye,side)),p;
    vec2 q=position.xy*2.-1.;
    // The first card is the flame. It turns round its axis to face the eye. The
    // second is the glow around the mouth of the engine.
    if(position.z<.5)p=base+axis*(position.y*size*(.35+.65*vPower))+side*q.x*wide*${card};
    else p=base+axis*wide*.5+(side*q.x+up*q.y)*wide*(3.2+1.6*vPower)+normalize(eye)*wide*1.2;
    vAt=vec3(position.xy,position.z);vSeed=shape.y;
    vec4 view=viewMatrix*vec4(p,1.);vFar=-view.z;
    gl_Position=projectionMatrix*view;
   }`, `
   uniform vec3 core,body,edge;
   uniform float time,burn;
   varying vec3 vAt;varying float vSeed,vPower;
   ${noise}${fog}
   void main(){
    float x=vAt.x*2.-1.,y=vAt.y,hide=0.;
    vec3 c;
    if(vAt.z>.5){
     float d=length(vec2(x,y*2.-1.));
     float halo=max(0.,1.-d);
     c=body*halo*halo*halo*.34+edge*halo*halo*.2;
    }else{
     float t=time+vSeed*37.;
     float slow=jetNoise(vec2(x*1.4+vSeed*9.,y*2.3-t*${slow})),fast=jetNoise(vec2(x*4.6+vSeed*5.,y*5.6-t*${fast}));
     float wide=(${outline.tail}+${outline.lip}*(1.-smoothstep(0.,${outline.neck},y))+${outline.waist}*exp(-y*${outline.fall}))*(1.-${outline.slim}*y)*(1.+(slow-.5)*.75*y+(fast-.5)*.35*y);
     float r=abs(x)/max(wide,.01);
     float skin=exp(-r*r*1.15),flesh=exp(-r*r*3.6),bone=exp(-r*r*17.);
     // Rings of pressure stand still in a fast flame.
     float ring=.5+.5*cos(y*37.-.6*sin(t*2.3));ring*=ring;ring*=ring*exp(-y*5.2-r*r*6.);
     float tail=1.-smoothstep(.42,1.,y+.34*(fast-.5)+.22*(slow-.5));
     float mouth=smoothstep(0.,.025,y);
     c=edge*skin*.5+body*flesh*(.36+.3*slow)+core*(bone*(1.-smoothstep(.06,.74,y))*1.05+ring*.55);
     float shape=tail*mouth*(1.-smoothstep(.86,1.,abs(x)));
     c*=shape;hide=shape*min(1.,skin*.35+flesh*.6);
    }
    float air=clearAir()*smoothstep(0.,.35,vPower);
    gl_FragColor=vec4(c*air*(.55+.45*vPower)*burn,hide*air);
    #include <colorspace_fragment>
   }`, { spent:{ value:0 }, core:tint(core), body:tint(body), edge:tint(edge) })
  const mesh = new T.Mesh(geometry, material)
  mesh.name = name; mesh.userData.dynamic = true; mesh.renderOrder = 3
  return { mesh, set(time, power, spent = 0) { material.uniforms.time.value = time; material.uniforms.power.value = power; material.uniforms.spent.value = spent; mesh.visible = power > .005 && spent < 1 } }
}

// Where a flame hits the ground: a pool that boils outwards. Lies flat, y up.
export function pool(radius, { core = '#eafcff', body = '#4fd0ff', edge = '#1746d8', name = 'Plasma pool' } = {}) {
  const material = glowing(`
   varying vec2 vAt;varying float vFar;
   void main(){vAt=position.xz/${radius.toFixed(2)};vec4 view=modelViewMatrix*vec4(position,1.);vFar=-view.z;gl_Position=projectionMatrix*view;}`, `
   uniform vec3 core,body,edge;
   uniform float time,power,burn;
   varying vec2 vAt;
   ${noise}${fog}
   void main(){
    float d=length(vAt);
    vec2 out_=vAt/max(d,.001);
    // Sampling along the direction, not the angle, leaves no seam at the back.
    float heat=jetNoise(out_*(2.6+d*2.)+vec2(d*3.-time*.9,time*.17))*.62+jetNoise(out_*(6.5+d*7.)+vec2(d*9.-time*${boil},3.))*.38;
    float fall=max(0.,1.-d);
    vec3 c=edge*fall*fall*(.3+.9*heat)+body*pow(fall,3.4)*(.1+1.2*heat)+core*exp(-d*d*34.)*.8;
    float crest=fract(d*1.6-time*.42);
    c+=body*smoothstep(.7,.96,crest)*(1.-smoothstep(.96,1.,crest))*fall*fall*.42*(.4+heat);
    gl_FragColor=vec4(c*power*burn*clearAir(),min(.6,fall*fall*(.2+heat))*power*clearAir());
    #include <colorspace_fragment>
   }`, { core:tint(core), body:tint(body), edge:tint(edge) })
  const mesh = new T.Mesh(new T.CircleGeometry(radius, 40).rotateX(-Math.PI / 2), material)
  mesh.name = name; mesh.userData.dynamic = true; mesh.renderOrder = 2
  return { mesh, set(time, power) { material.uniforms.time.value = time; material.uniforms.power.value = power; mesh.visible = power > .005 } }
}
