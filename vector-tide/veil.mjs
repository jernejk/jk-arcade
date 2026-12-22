// A curtain of light that fills an arch. Its threads fork again and again on their
// way up, and pulses climb them. It parts for whoever rides through.
import * as T from './three.mjs'
import { glowValue } from './tune.mjs'

// The arch is half an ellipse, `wide` to each side and `high`, on legs that go
// `down` metres. The curtain hangs in its own XY plane with the middle at 0, 0.
//   set(time, power, part)    part 0 closed, 1 open wide enough for a race
export function veil(wide, high, { down = 3, forks = 5, core = '#f3fff6', body = '#56ffb4', edge = '#0d7f77', name = 'Veil' } = {}) {
  const material = new T.ShaderMaterial({
    fog:true, transparent:true, depthWrite:false, side:T.DoubleSide, premultipliedAlpha:true,
    uniforms:{
      ...T.UniformsUtils.clone(T.UniformsLib.fog), time:{ value:0 }, power:{ value:1 }, part:{ value:0 }, burn:glowValue,
      core:{ value:new T.Color(core) }, body:{ value:new T.Color(body) }, edge:{ value:new T.Color(edge) }
    },
    vertexShader:`
varying vec2 vAt;varying float vFar;
void main(){vAt=position.xy;vec4 view=modelViewMatrix*vec4(position,1.);vFar=-view.z;gl_Position=projectionMatrix*view;}`,
    fragmentShader:`
varying vec2 vAt;varying float vFar;
uniform vec3 core,body,edge;uniform float time,power,part,burn,fogDensity;
const vec2 size=vec2(${wide.toFixed(2)},${high.toFixed(2)});
float veilHash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float veilNoise(vec2 p){vec2 j=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(veilHash(j),veilHash(j+vec2(1,0)),f.x),mix(veilHash(j+vec2(0,1)),veilHash(j+vec2(1)),f.x),f.y);}
void main(){
 vec2 q=vAt/size;
 float reach=length(vec2(q.x,max(q.y,0.))),up=clamp((vAt.y+${down.toFixed(2)})/(size.y+${down.toFixed(2)}),0.,1.);
 float warp=(veilNoise(vec2(q.x*2.3+4.,up*3.4-time*.11))-.5)*.34*up+.012*sin(up*17.-time*1.2);
 float x=clamp((q.x+warp)*.5+.5,0.,.9999);
 // One stem at the foot. At every fork each thread becomes two, and the two end
 // in the middle of the next, narrower pair of cells.
 float level=pow(up,1.12)*${forks.toFixed(1)},k=floor(level),f=smoothstep(0.,1.,fract(level)),cell=exp2(-k);
 float id=floor(x/cell),middle=(id+.5)*cell,off=min(abs(x-middle+cell*.25*f),abs(x-middle-cell*.25*f))*size.x*2.;
 float thick=.5*exp2(-level*.5)+.03,thin=clamp(thick/max(fwidth(vAt.x),.001),.35,1.);
 float thread=exp(-off*off/(thick*thick))*thin,halo=exp(-off*(.55+.22*level));
 // Pulses of light on their way up, each thread in its own time.
 float run=fract(up*1.15-time*.2+veilHash(vec2(id,k))*.12),pulse=smoothstep(0.,.05,run)*(1.-smoothstep(.05,.34,run));
 float cloth=veilNoise(vec2(q.x*17.+warp*21.,up*1.5-time*.23))*.6+veilNoise(vec2(q.x*41.+warp*33.,up*2.6-time*.41))*.4;
 float rim=smoothstep(.72,1.,reach);
 vec3 c=body*(thread*(.5+1.1*pulse)+halo*(.16+.22*pulse)+rim*rim*(.3+.4*cloth))+edge*(.1+.55*cloth*cloth+.3*rim)+core*thread*pulse*.8;
 float hide=clamp(.08+.2*cloth+.22*rim+thread*.5,0.,.8);
 // It opens around the riders. The cut edge burns and flutters.
 float gap=length(vec2(vAt.x,(vAt.y+${down.toFixed(2)}-2.)*.82))/(size.x*1.12)+(cloth-.5)*.14,open=part*1.7;
 float cut=smoothstep(open-.02,open+.05,gap+.001),burned=exp(-pow((gap-open-.03)*17.,2.))*smoothstep(0.,.08,part)*(1.-smoothstep(.75,1.,part));
 c=c*cut+(core*.4+body*.7)*burned;hide=hide*cut+burned*.5;
 float on=power*exp(-fogDensity*fogDensity*vFar*vFar)*(1.-smoothstep(.985,1.,reach));
 gl_FragColor=vec4(c*on*mix(1.,burn,.7),hide*on);
 #include <colorspace_fragment>
}`
  })
  const plane = new T.PlaneGeometry(wide * 2, high + down); plane.translate(0, (high - down) / 2, 0)
  const mesh = new T.Mesh(plane, material), { uniforms } = material
  mesh.name = name; mesh.userData.dynamic = mesh.userData.opticalOnly = true; mesh.renderOrder = 2; mesh.raycast = () => {}
  return {
    mesh,
    set(time, power, part = 0) {
      uniforms.time.value = time; uniforms.power.value = power; uniforms.part.value = part
      mesh.visible = power > .004 && part < 1
    }
  }
}
