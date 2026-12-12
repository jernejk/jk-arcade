import * as T from './three.mjs'
import {rand} from './tracks.mjs'

// The sky is evaluated in viewing direction. Only the cloud floor and the
// waves above the city use world coordinates, so they show parallax on dives.
export const asgardSky=`
 vec3 col=mix(midColor,topColor,pow(smoothstep(.01,.65,h),.48));
 col=mix(haze,col,smoothstep(0.,.11,h));
 if(d.y<0.){
  float reach=-cameraPosition.y/min(d.y,-.0001);
  vec2 p=(cameraPosition.xz+d.xz*reach)*.006+time*vec2(.019,.007);
  float n=noise(p)+.49*noise(2.23*p)+.26*noise(4.67*p);
  float rim=smoothstep(.63,1.3,n);
  vec3 masses=mix(seaColor,vec3(.32,.24,.59),rim);
  masses+=vec3(.65,.38,.24)*smoothstep(.93,1.44,n);
  col=mix(masses,haze,smoothstep(260.,1210.,reach));
 }else{
  // Two folded curtains with a luminous hem and fine vertical pleats.
  vec2 u=d.xz/max(.01,length(d.xz));
  float phase=time*.105;
  for(int i=0;i<2;i++){
   float k=float(i);
   vec2 p=u*vec2(3.1,4.6)+vec2(phase*.23+7.*k,k*3.2);
   float arc=.084+.165*k+.14*noise(p)+.07*sin(u.x*6.+u.y*5.+k*3.+phase);
   float y=h-arc;
   float fold=noise(4.3*p+vec2(h*.53,phase*.17));
   float rays=noise(20.*p+vec2(fold*2.,time*.016));
   float hem=smoothstep(-.034,.008,y)*exp(-max(0.,y)*(6.4+fold*4.));
   vec3 silks=mix(vec3(.015,1.,.57),vec3(.07,.36,1.),k);
   silks=mix(silks,vec3(.84,.04,.95),smoothstep(-.04,.19,y)*.82);
   col+=silks*(.06+.85*fold*fold)*(.44+.65*rays)*hem*smoothstep(.02,.17,h);
  }
  vec2 g=d.xz/(abs(d.x)+h+abs(d.z));
  for(int i=0;i<2;i++){
   vec2 grid=g*(i==0?194.:424.);
   float spark=hash(floor(grid));
   vec2 l=abs(fract(grid)-.5);
   float point=1.-smoothstep(.015,.23,length(l));
   if(i==0)point+=.5*(1.-smoothstep(.01,.06,min(l.x,l.y)))*(1.-smoothstep(.04,.46,length(l)));
   col+=vec3(.82,.92,1.)*smoothstep(.963,1.,spark)*point*smoothstep(.05,.26,h);
  }
  col+=sunColor*(.30*exp(-dist*8.)+.32*exp(-abs(dist-.082)*163.));
  col=mix(col,sunColor*1.55,1.-smoothstep(.059,.061,dist));
 }
`

// Crossing wave fronts concentrate sunlight into a moving net. Use the same
// projection on the sea floor, the deck and the large architectural batches.
const glints=`
 float glints(vec2 p,float t){
  p+=.31*sin(p.yx*1.49+t*.57)+.22*cos(p*.86-t*.37);
  float a=sin(p.x+t*.27)+sin(dot(p,vec2(-.55,.89))+t*.46)+sin(dot(p,vec2(.7,.94))-t*.33);
  float b=sin(p.y+t*.32)+cos(p.x*.77-p.y*.57+t*.45);
  float v=min(abs(a),abs(b));
  return 1.-smoothstep(.015,.17,v);
 }
`
export const atlantisSky=`
 float layer=d.y<0.?0.:310.;
 float reach=(layer-cameraPosition.y)/(d.y<0.?min(d.y,-.001):max(d.y,.001));
 vec2 floorXZ=cameraPosition.xz+d.xz*reach;
 vec3 col=haze;
 if(d.y<0.){
  float ridge=noise(floorXZ*.043);
  float sand=.7+.21*ridge+.13*sin(.58*floorXZ.x+5.*ridge);
  vec3 floorLight=seaColor*sand+vec3(.02,.097,.10)*glints(floorXZ*.19,time);
  col=mix(floorLight,haze,smoothstep(60.,530.,reach));
 }else{
  // A rippled roof above the track. The streaks converge on the bright patch
  // and drift independently of the viewer, including in still photos.
  vec2 p=floorXZ*vec2(.023,.052)+time*vec2(.04,.02);
  float chop=noise(p)+.44*noise(p*2.72-time*.11)+.2*noise(p*5.6+time*.06);
  vec2 dir=d.xz-sun.xz*d.y/sun.y;
  dir/=max(.01,length(dir));
  float beams=noise(13.*dir+time*.037)*.75+.25*noise(47.*dir-time*.033);
  float rays=smoothstep(.32,.94,beams)*smoothstep(.0,.48,h);
  float light=exp(-dist*3.);
  col=mix(haze,topColor,smoothstep(.0,.81,h));
  col+=midColor*(.38+.53*rays)*smoothstep(.0,.51,h);
  col+=sunColor*(.36*light+1.3*exp(-dist*11.)+.33*rays);
  col+=sunColor*(.05+.32*light)*smoothstep(.22,.74,h)*smoothstep(.68,1.29,chop);
 }
`

// Reuse the ordinary materials and their fog, lights and depth handling.
// The projection is attached once, after the static scenery has been packed.
export function sunbeams(scene,sky){
 scene.traverse(obj=>{
  const m=obj.material
  if(!obj.isMesh||!(m.isMeshLambertMaterial||obj.name==='Race deck'))return
  if(m.transparent||obj.geometry.attributes.position.count<600)return
  m.onBeforeCompile=program=>{
   program.uniforms.tideTime=sky.uniforms.time
   program.vertexShader='varying vec3 currentPoint;\n'+program.vertexShader.replace('#include <project_vertex>',
    '#include <project_vertex>\n currentPoint=(modelMatrix*vec4(transformed,1.)).xyz;')
   program.fragmentShader='varying vec3 currentPoint; uniform float tideTime;\n'+glints+
    program.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 uvSea=(currentPoint.xz+vec2(.28,-.18)*currentPoint.y)*.28;
     float sheen=glints(uvSea,tideTime);
     outgoingLight+=vec3(.015,.07,.086)*sheen*(.33+outgoingLight.g);
     #include <opaque_fragment>`)
  }
 })
}

// A single point draw for the suspended air, wrapped in world space around
// the camera. Specks stay at depth so nearer masonry occludes them.
export function bubbles(scene,uniforms,seed){
 const rng=rand(seed),positions=new Float32Array(490*3)
 for(let i=0;i<positions.length;i++)positions[i]=rng()*156
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(positions,3))
 const mat=new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   uniform float time;
   varying float life;
   void main(){
    vec3 p=position+vec3(1.6*sin(time*.61+position.z),time*(.66+fract(position.x)*1.44),time*.13);
    vec3 v=mod(p-cameraPosition+78.,156.)-78.;
    vec4 eye=viewMatrix*vec4(cameraPosition+v,1.);
    life=(1.-smoothstep(42.,78.,length(v)))*smoothstep(3.,16.,-eye.z);
    gl_Position=projectionMatrix*eye;
    gl_PointSize=clamp((75.+102.*fract(position.y))/-eye.z,1.,9.);
   }`,
  fragmentShader:`
   varying float life;
   void main(){
    vec2 p=gl_PointCoord-.5;
    float r=length(p);
    float gleam=smoothstep(.12,.39,r)*(.5+.45*p.x-.55*p.y);
    gl_FragColor=vec4(.44,.91,1.,life*(.13+gleam)*(1.-smoothstep(.38,.5,r)));
   }`
 })
 const spray=new T.Points(geo,mat)
 spray.frustumCulled=false
 scene.add(spray)
 return spray
}

export const oceanFunctions=glints
