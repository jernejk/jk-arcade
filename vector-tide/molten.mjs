// Lava: a sea of molten rock with cooling plates that drift on it. One flat sheet
// follows the camera, just like the water of the other circuits.
import * as T from './three.mjs'
import { glowValue } from './tune.mjs'

const vertexShader = `
 varying vec3 eyeRay;
 void main(){
  vec3 p=vec3(position.x+cameraPosition.x,0.,position.y+cameraPosition.z);
  eyeRay=p-cameraPosition;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`

const fragmentShader = `
 uniform vec3 haze,seaColor,sunColor;
 uniform float time,burn,fine;
 varying vec3 eyeRay;
 float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float noise(vec2 p){vec2 j=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(j),hash(j+vec2(1,0)),f.x),mix(hash(j+vec2(0,1)),hash(j+vec2(1)),f.x),f.y);}
 void main(){
  float depth=length(eyeRay);
  vec2 p=eyeRay.xz+cameraPosition.xz;
  // Slow currents fold the surface. The plates ride on them.
  vec2 q=p*.0105;
  vec2 drift=vec2(noise(q+vec2(time*.021,3.)),noise(q.yx*1.27-vec2(time*.017,8.)))-.5;
  vec2 r=p*.026+drift*3.1+time*vec2(.034,-.019);
  float near=1.-smoothstep(90.,340.,depth);
  float big=noise(r),mid=mix(.5,noise(r*2.37+drift*1.7+9.),1.-smoothstep(260.,700.,depth));
  float small=fine>0.&&near>0.?mix(.5,noise(r*6.3-time*.07),near*fine):.5;
  float skin=big*.68+mid*.3+small*.12;
  float plate=smoothstep(.5,.62,skin);
  // Where a plate breaks off, its rim glows white hot. Thin veins run through it.
  float rim=plate*(1.-plate)*4.;
  float vein=pow(max(0.,1.-abs(mid*2.-1.)),10.)*near;
  float heat=mix(.6+.34*mid+.14*(small-.5),.1+.16*small,plate);
  heat+=rim*.34+plate*vein*.62*(.6+.4*sin(time*.9+big*21.));
  heat*=.93+.07*sin(time*.7+big*9.);
  if(near>0.){
   // Now and then a bubble rises, swells and opens.
   vec2 cell=floor(p/31.);
   float phase=fract(time*.105+hash(cell+2.));
   vec2 c=(cell+.5+.32*(vec2(hash(cell+3.),hash(cell+7.))-.5))*31.;
   float d=length(p-c),size=2.2+6.*hash(cell+11.),there=step(.42,hash(cell+5.))*near;
   float ring=1.-smoothstep(0.,1.5,abs(d-size*phase*1.5));
   heat+=there*(1.-phase)*(ring*.5+(1.-smoothstep(0.,size*.9,d))*smoothstep(0.,.12,phase)*.6);
  }
  vec3 crust=seaColor*vec3(.055,.03,.12)+vec3(.012,.004,.012);
  vec3 glowing=mix(seaColor*vec3(.62,.3,.4),seaColor*1.25+vec3(.05,.02,0.),smoothstep(.22,.55,heat));
  glowing=mix(glowing,sunColor*vec3(1.08,.86,.42),smoothstep(.6,.98,heat));
  glowing=mix(glowing,vec3(1.,.94,.72),smoothstep(1.,1.35,heat));
  vec3 colour=mix(crust,glowing,smoothstep(.08,.42,heat));
  colour*=1.+(burn-1.)*smoothstep(.55,1.,heat);
  colour=mix(colour,haze,smoothstep(150.,780.,depth));
  gl_FragColor=vec4(colour,1.);
  #include <colorspace_fragment>
 }`

// `sky` holds the uniforms of the sky, which already carry the time, the haze and
// the colour of the sea. Returns the sheet; call `rich(0)` on a slow device.
export function molten(sky) {
  const { haze, seaColor, sunColor, time } = sky, fine = { value:1 }
  const sheet = new T.Mesh(new T.PlaneGeometry(2400, 2400), new T.ShaderMaterial({
    vertexShader, fragmentShader, side:T.BackSide, uniforms:{ haze, seaColor, sunColor, time, burn:glowValue, fine }
  }))
  sheet.name = 'Molten sea'
  sheet.frustumCulled = false
  // Scenery writes its depth first, and the sheet only fills what is left.
  sheet.renderOrder = 99
  sheet.userData.dynamic = sheet.userData.water = true
  return { sheet, rich(on) { fine.value = +on } }
}
