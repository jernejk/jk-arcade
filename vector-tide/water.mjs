import * as T from './three.mjs'
import {reflectScenery} from './power.mjs'
import {mirror} from './mirror.mjs'
import {rand} from './tracks.mjs'

const waterways=new Set(['brisbane','dream','maribor','celje','valley','tokyo','lagoon','frost','haven','clock','chongqing','sf','melbourne','sydney'])

// A seamless tile supplies wave slopes and two bands of sun glitter. It
// only needs to be generated once. Mips keep the skyline from sparkling
// as a racing camera moves several metres per frame.
let tile
function swell(){
  if(tile)return tile
  const random=rand(4286),n=128,grid=new Float32Array(n*n)
  for(const count of [4,8,16,32]){
    const g=Float32Array.from({length:count*count},()=>random()-.5)
    const get=(x,y)=>g[(y%count)*count+x%count]
    const step=n/count,fade=t=>t*t*(3-2*t)
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const a=Math.floor(x/step),b=Math.floor(y/step)
      const s=fade(x/step-a),t=fade(y/step-b)
      grid[y*n+x]+=Math.sqrt(step)*((1-t)*((1-s)*get(a,b)+s*get(a+1,b))+t*((1-s)*get(a,b+1)+s*get(a+1,b+1)))
    }
  }
  const height=(x,y)=>grid[((y+n)%n)*n+(x+n)%n]
  tile=new Uint8ClampedArray(n*n*4)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=(y*n+x)*4
    tile[i]=128+97*(height(x+1,y)-height(x-1,y))
    tile[i+1]=128+97*(height(x,y+1)-height(x,y-1))
    tile[i+2]=128+29*height(x,y)
    tile[i+3]=255*random()
  }
  return tile
}

const vertexShader=`
 uniform mat4 reflectedView;
 varying vec3 eyeRay;
 varying vec3 screen;
 void main(){
   vec3 p=vec3(position.x+cameraPosition.x,0.,position.y+cameraPosition.z);
   eyeRay=p-cameraPosition;
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   screen=(reflectedView*vec4(p,1.)).xyw;
 }`
const fragmentShader=`
 uniform vec3 midColor,topColor,haze,sun,sunColor,seaColor;
 uniform float time,dark,lagoon,ice,strength;
 uniform sampler2D swell,mirrorMap;
 varying vec3 eyeRay;
 varying vec3 screen;
 void main(){
   float depth=length(eyeRay);
   vec3 d=eyeRay/max(.001,depth);
   vec2 p=eyeRay.xz+cameraPosition.xz;
   vec2 wind=vec2(.8,.6);
   vec2 river=vec2(dot(p,wind),dot(p,vec2(-wind.y,wind.x)));
   vec4 a=texture2D(swell,river*vec2(.012,.035)+time*vec2(.012,.043));
   vec4 b=texture2D(swell,(river+vec2(.46,-.52)*river.yx)*vec2(.026,.109)-time*vec2(.022,.08));
   vec2 waves=(a.rg-.5)*.86+(b.rg-.5)*.53;
   float ripple=waves.x*.53+waves.y;
   float facing=clamp(-d.y+.16*ripple,.0,1.);
   float fresnel=pow(1.-facing,3.);
   vec3 sky=mix(midColor,topColor,smoothstep(.04,.87,facing));
   vec3 pool=seaColor*(.64+.37*a.b+.54*ripple);
   vec3 colour=mix(pool,sky*vec3(.67,.86,.96),.075+fresnel*.28);
   vec3 sunRay=reflect(sun,vec3(0.,1.,0.));
   float along=dot(d.xz,sunRay.xz);
   float across=dot(d.xz,vec2(-sunRay.z,sunRay.x));
   float path=max(0.,1.-abs(across+waves.x*.14)*6.8)*smoothstep(.25,.7,along);
   float glint=max(0.,1.-abs(d.y-sunRay.y+.42*ripple)*3.7);
   colour+=sunColor*(.03+1.46*glint*glint)*path*path;
   // The atoll has pale, shifting patches of refracted light over sand.
   if(lagoon>.0){
     float lace=abs(a.b+b.b*.54-.77);
     colour+=vec3(.17,.32,.21)*lagoon*(.17+a.b*.52+.48*(1.-smoothstep(.0,.043,lace)));
   }
   if(ice>.0)colour+=vec3(.04,.26,.28)*max(0.,a.b-.28);
   if(strength>0.){
     vec2 uv=.5+.5*screen.xy/screen.z;
     vec2 chop=vec2(waves.x*.023,ripple*.074)*(.55+.65*facing);
     vec4 reflected=texture2D(mirrorMap,uv+chop);
     // RGB already incorporates the coverage at the filtered silhouette.
     float k=strength*(.51+.15*dark+.24*fresnel)*(1.-smoothstep(250.,620.,depth));
     vec3 tint=mix(vec3(.72,.82,.92),vec3(.52,.73,.81),facing);
     colour=colour*(1.-k*reflected.a)+k*(tint*reflected.rgb+reflected.a*pool*.24);
   }
   // Small sunlit crests appear and disappear with the interference.
   float flash=smoothstep(.33,.47,ripple)*smoothstep(.52,.74,b.b+.3*waves.x);
   colour+=mix(sunColor,vec3(.74,1.,1.),.53)*flash*(.61+.9*path);
   colour=mix(colour,haze,smoothstep(155.,740.,depth));
   gl_FragColor=vec4(colour,1.);
   #include <colorspace_fragment>
 }`

export function water(scene,group,course,sky,renderer){
  if(!waterways.has(course.id))return
  const map=new T.DataTexture(new Uint8Array(swell().buffer),128,128)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.needsUpdate=true
  const uniforms={...sky.uniforms,reflectedView:{value:new T.Matrix4()},swell:{value:map},strength:{value:0},mirrorMap:{value:null},
    lagoon:{value:course.id==='lagoon'?1:course.id==='haven'?.38:0},ice:{value:+(course.id==='frost')}}
  const material=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,side:T.BackSide})
  const surface=new T.Mesh(new T.PlaneGeometry(2400,2400),material)
  surface.name='Waterline'
  surface.frustumCulled=false
  // Opaque scenery writes depth first. The river only shades the remaining
  // visible fragments and clips submerged pilings before the sky is drawn.
  surface.renderOrder=99
  surface.userData.water=true
  scene.add(surface)
  const position=new T.Vector3(),angle=new T.Quaternion(),projection=new T.Matrix4()
  const led=group.userData.bridgeLights?.geometry.attributes.color
  let image,lastTime=-1,palette=-1
  function update(camera,quality,pixel,view,shot){
    if(!reflectScenery(quality,pixel,view,shot)){
      uniforms.strength.value=0
      if(image&&(quality==='saver'||quality==='low')){
        image.dispose();image=undefined
        uniforms.mirrorMap.value=null
      }
      return
    }
    const t=uniforms.time.value
    // Reproject the previous view onto the water as the slow camera glides.
    // Ripples animate every frame. A cut, fold or light change updates now.
    if(!uniforms.strength.value||Math.abs(t-lastTime)>=1/16||
       position.distanceToSquared(camera.position)>.49||Math.abs(angle.dot(camera.quaternion))<.9999||
       !projection.equals(camera.projectionMatrix)||palette!==led?.version){
      image??=mirror(renderer,group,course)
      uniforms.mirrorMap.value=image.render(camera)
      uniforms.reflectedView.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
      position.copy(camera.position);angle.copy(camera.quaternion);projection.copy(camera.projectionMatrix)
      lastTime=t;palette=led?.version
    }
    uniforms.strength.value=1
  }
  return {update,invalidate(){uniforms.strength.value=0},dispose(){image?.dispose();map.dispose()}}
}
