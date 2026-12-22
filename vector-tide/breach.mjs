// Holes in the sky. `breach()` is a storm around a throat that leads far away: the
// shader follows each ray down a cone, so the walls slide past as you ride under
// it. `corona()` is a gate you can look through, with a rim like the edge of a sun.
// Both are one flat disc in their own XY plane, facing +z, and one draw call.
import * as T from './three.mjs'
import { flareValue } from './tune.mjs'

const noise = `
float breachHash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float breachNoise(vec2 p){vec2 j=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(breachHash(j),breachHash(j+vec2(1,0)),f.x),mix(breachHash(j+vec2(0,1)),breachHash(j+vec2(1)),f.x),f.y);}
vec2 turned(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);}`

const vertexShader = `
varying vec2 vAt;varying vec3 vEye;varying float vFar;
uniform float size;
void main(){
 vAt=position.xy/size;
 vEye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz/size;
 vec4 view=modelViewMatrix*vec4(position,1.);vFar=-view.z;
 gl_Position=projectionMatrix*view;
}`

const head = `
varying vec2 vAt;varying vec3 vEye;varying float vFar;
uniform vec3 core,body,edge,deep;
uniform float time,power,burn,fogDensity,mouth;
${noise}
float clearAir(){return exp(-fogDensity*fogDensity*vFar*vFar);}`

// The colour is added, and alpha says how much of the background it hides.
function disc(radius, fragmentShader, colors, extra, name) {
  const material = new T.ShaderMaterial({
    vertexShader, fragmentShader:head + fragmentShader, fog:true, transparent:true, depthWrite:false, side:T.DoubleSide, premultipliedAlpha:true,
    uniforms:{
      ...T.UniformsUtils.clone(T.UniformsLib.fog), time:{ value:0 }, power:{ value:1 }, burn:flareValue, size:{ value:radius },
      ...Object.fromEntries(Object.entries(colors).map(([key, value]) => [key, { value:new T.Color(value) }])), ...extra
    }
  })
  const mesh = new T.Mesh(new T.CircleGeometry(radius, 40), material)
  mesh.name = name; mesh.userData.dynamic = true; mesh.renderOrder = 2
  return mesh
}

// `mouth` is the radius of the hole and `depth` how far down the throat goes, both
// as a share of `radius`. `turn` is -1 for a storm that spins the other way.
//   set(time, power, wave)
// power 0 to 1 opens it from a point. wave 0 to 1 sends one ring outwards, for the
// moment when something comes through.
export function breach(radius, { mouth = .6, depth = 2.6, turn = 1, arcs = 1, core = '#f1fbff', body = '#4fb6ff', edge = '#2b46d6', deep = '#070b24', name = 'Breach' } = {}) {
  const mesh = disc(radius, `
uniform float depth,turn,arcs,wave;
// Light on the wall of the throat, u down along it.
float wall(vec2 way,float u){
 vec2 a=turned(way,turn*(u*1.25-time*.3)),b=turned(way,turn*(u*2.1-time*.55));
 return breachNoise(a*2.1+vec2(u*1.1-time*.55,3.))*.6+breachNoise(b*5.7+vec2(u*2.6-time*1.3,9.))*.4;
}
void main(){
 float r=length(vAt),open=smoothstep(0.,.75,power),lit=smoothstep(0.,.5,power);
 vec2 way=vAt/max(r,.0001);
 // The lip is never quite still, and never a perfect circle.
 float lip=mouth*open*(1.+.10*(breachNoise(way*1.5+time*.21)-.5)+.05*(breachNoise(way*4.6-time*.5)-.5));
 float out_=r-lip,hide=0.;
 vec3 c=vec3(0.);
 if(out_<0.){
  // Follow the ray to the wall of a cone that narrows with distance.
  vec3 d=normalize(vec3(vAt,0.)-vEye);d.z=-abs(d.z);
  float k=lip/depth,A=dot(d.xy,d.xy)-k*k*d.z*d.z,B=dot(vAt,d.xy)-lip*k*d.z,C=r*r-lip*lip,q=B*B-A*C;
  float root=B+sqrt(max(q,0.)),s=q>0.&&root>.0001?-C/root:1e3;
  float z=clamp(-s*d.z/depth,0.,1.),u=-log(1.-z*.985);
  vec2 hit=normalize(vAt+s*d.xy+vec2(.00001));
  float n=wall(hit,u),near=1.-z;
  float rib=pow(max(0.,.5+.5*sin(atan(hit.y,hit.x)*5.+turn*(u*3.4-time*.85)+n*3.4)),5.);
  c=mix(edge*.3,deep,smoothstep(.0,.42,z));
  c+=edge*n*n*1.1*near*near+body*pow(max(n,0.),3.6)*2.1*near*near*near;
  c+=mix(body,core,.2)*rib*(.25+n)*near*(.14+.5*near);
  // Every few seconds a ring of light climbs up from below.
  float climb=u-3.6+mod(time*.62,5.2);
  c+=body*exp(-climb*climb*9.)*(.25+.6*n)*step(.02,z);
  // Far down it is night again, with other stars.
  vec2 field=d.xy/max(-d.z,.05)*15.,cell=floor(field);
  float star=breachHash(cell+3.);
  c+=core*step(.86,star)*(1.-smoothstep(.02,.11,length(fract(field)-.5+.5*(star-.93))))*smoothstep(.45,.9,z)*(.6+.4*sin(time*1.3+star*60.));
  hide=1.;
 }
 float past=max(out_,0.),skim=turn*(past*5.-time*.42);
 vec2 a=turned(way,skim),b=turned(way,skim*1.6);
 float n=breachNoise(a*2.6+vec2(past*3.5-time*.5,5.))*.6+breachNoise(b*7.+vec2(past*8.-time*1.2,1.))*.4;
 if(out_>-.02){
  // Flames that are dragged round with the storm and torn off outwards.
  float reach=(.07+.42*n*n)*open,x=clamp(out_/max(reach,.001),0.,1.),flame=1.-x*x*(3.-2.*x);
  vec3 f=mix(mix(core,body,smoothstep(0.,.055,x)),edge,smoothstep(.2,.95,x));
  float grain=.42+.8*n;
  c+=f*flame*grain;
  hide=max(hide,flame*(1.-.35*x));
 }
 // The torn edge itself: thin in places, thick where the storm pulls at it.
 float torn=breachNoise(way*4.3+vec2(time*.31,2.-time*.17));
 c+=edge*exp(-past*6.5)*.34*(1.-hide*.6)+mix(body,core,.35+.65*torn)*exp(-out_*out_*mix(24000.,4600.,torn*torn))*(.5+.75*torn);
 for(float i=0.;i<2.;i++){
  // Lightning runs along the lip. It wanders and never blinks.
  float seen=smoothstep(.5,.78,breachNoise(way*1.15+vec2(i*5.3+time*.31,i*9.-time*.17)));
  if(seen*arcs>0.){
   float jag=abs(breachNoise(way*7.+vec2(time*.9,i*4.))-.5)+.45*abs(breachNoise(way*17.-vec2(time*1.6,i*7.))-.5);
   float off=abs(out_-(.035+.16*breachNoise(way*2.1+vec2(i*8.,time*.4))+.10*jag));
   c+=(core*exp(-off*210.)*1.5+body*exp(-off*38.)*.42)*seen*arcs*open;
  }
 }
 if(wave>0.&&wave<1.){
  float ring=(r-lip-wave*(1.-mouth))*26.;
  c+=mix(core,body,wave)*exp(-ring*ring)*(1.-wave)*(1.-wave)*1.4;
 }
 float rim=(1.-smoothstep(.84,1.,r))*lit,air=clearAir();
 gl_FragColor=vec4(c*rim*air*burn,clamp(hide,0.,1.)*rim*mix(1.,air,.5));
 #include <colorspace_fragment>
}`, { core, body, edge, deep }, { mouth:{ value:mouth }, depth:{ value:depth }, turn:{ value:turn }, arcs:{ value:arcs }, wave:{ value:0 } }, name)
  const { uniforms } = mesh.material
  return {
    mesh,
    set(time, power, wave = 0) {
      uniforms.time.value = time; uniforms.power.value = power; uniforms.wave.value = wave
      mesh.visible = power > .004
    }
  }
}

// A gate with a clear middle. Loops of light rise from its rim, hang there and
// fall back, like the ones on the edge of the sun. Long streamers stand behind them.
//   set(time, power)      power 0 to 1 opens it from a point
export function corona(radius, { mouth = .66, turn = 1, core = '#fffbe2', body = '#ffb43a', edge = '#e2431f', deep = '#7a2c1c', name = 'Corona' } = {}) {
  const mesh = disc(radius, `
uniform float turn;
void main(){
 float r=length(vAt),open=smoothstep(0.,.9,power),lip=mouth*open,grown=.3+.7*open;
 vec2 way=vAt/max(r,.0001);
 float off=r-lip,past=max(off,0.),inside=max(-off,0.),outer=step(0.,off);
 vec2 near=turned(way,turn*(past*2.4-time*.33)),far=turned(way,turn*(past*1.1-time*.09));
 float n=breachNoise(near*3.4+vec2(off*6.-time*.5,2.))*.6+breachNoise(near*9.+vec2(off*13.-time*1.2,6.))*.4;
 float hot=exp(-off*off*mix(6200.,1100.,smoothstep(.35,.8,n))/(grown*grown));
 vec3 c=core*hot*(.95+.7*n)+body*exp(-abs(off)*27./grown)*(.3+.8*n);
 // Fifteen loops in two rows. Each has its own size and hour, and leaves the
 // place to another when it has fallen back.
 float around=atan(way.y,way.x)/6.2831853;
 for(float i=0.;i<2.;i++){
  float cells=6.+3.*i,place=around*cells+turn*time*(.05-.09*i),id=mod(floor(place),cells)+i*20.;
  float age=time*(.09+.06*breachHash(vec2(id,4.)))+breachHash(vec2(id,9.))*5.,life=floor(age);
  age-=life;
  float a=breachHash(vec2(id,life+.3)),b=breachHash(vec2(id+.7,life)),risen=smoothstep(0.,.42,age)*(1.-smoothstep(.72,1.,age));
  float wide=.24+.42*a,high=(.07+.17*b*b+.08*a)*risen*open+.0006,tall=clamp(past/high,0.,1.);
  float x=(fract(place)-.5)*2.-(b-.5)*.22-turn*past*.7+(n-.5)*.1*tall;
  float q=length(vec2(x/wide,past/high)),size=mix(wide*3.4/cells,high,tall);
  float strands=exp(-abs(q-1.)*size*150.)+.62*exp(-abs(q-.82)*size*190.)+.36*exp(-abs(q-.65)*size*200.);
  float haze=exp(-abs(q-.84)*size*28.);
  c+=(mix(core,body,.3+.6*tall)*strands*1.3+mix(body,edge,.35+.5*tall)*haze*.6)*(.55+.85*n)*(1.-.3*tall)*outer*smoothstep(0.,.1,risen);
 }
 float crown=breachNoise(far*2.6+vec2(time*.06,4.))*.65+breachNoise(far*6.5+vec2(-time*.1,8.))*.35;
 crown=smoothstep(.3,.85,crown);
 c+=mix(body,edge,smoothstep(0.,.2,past))*(crown*exp(-past*8.5/grown)*.95+exp(-past*13./grown)*.3)*outer;
 // The air in the opening is hot at the rim and clear in the middle.
 c+=mix(edge,body,n)*exp(-inside*15./grown)*(1.-outer)*(.1+.75*n*n);
 float rim=(1.-smoothstep(.7,1.,r))*smoothstep(0.,.12,power),air=clearAir();
 float hide=clamp(max(c.r,max(c.g,c.b))*.92,0.,1.);
 gl_FragColor=vec4(c*rim*air*burn,hide*rim*air);
 #include <colorspace_fragment>
}`, { core, body, edge, deep }, { mouth:{ value:mouth }, turn:{ value:turn } }, name)
  const { uniforms } = mesh.material
  return { mesh, set(time, power) { uniforms.time.value = time; uniforms.power.value = power; mesh.visible = power > .004 } }
}
