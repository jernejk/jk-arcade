// Green light in the eyes. Every pair is a soft additive smear in front of a
// face, no texture: one draw for however many eyes share the sheet.
import {AdditiveBlending,BufferGeometry,Color,Float32BufferAttribute,Mesh,ShaderMaterial} from './three.mjs';

// `eyes` are [x,y,z] centres in the parent's frame, `w` and `h` the size of each.
export function eyeGlow(eyes,w,h,color='#6dffc4'){
 const xyz=[],uv=[],index=[];
 for(const [i,[x,y,z]] of eyes.entries()){
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){xyz.push(x+(u-.5)*w,y+(v-.5)*h,z);uv.push(u,v)}
  index.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3);
 }
 const geometry=new BufferGeometry();
 geometry.setAttribute('position',new Float32BufferAttribute(xyz,3));
 geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));
 geometry.setIndex(index);
 const level={value:0},tone={value:new Color(color)};
 const mesh=new Mesh(geometry,new ShaderMaterial({
  uniforms:{level,tone},transparent:true,depthWrite:false,blending:AdditiveBlending,
  vertexShader:`varying vec2 at;void main(){at=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   uniform float level;uniform vec3 tone;varying vec2 at;
   void main(){
    float r=length(at*vec2(1.,1.6)),core=exp(-r*r*9.),halo=max(0.,1.-r);
    gl_FragColor=vec4(mix(tone,vec3(1.),core*.3),level*(core*.9+halo*halo*.55));
    #include <colorspace_fragment>
   }`
 }));
 mesh.name='Green light in the eyes';mesh.renderOrder=3;mesh.userData.opticalOnly=true;
 mesh.raycast=()=>{};
 return {mesh,set(amount){level.value=amount;mesh.visible=amount>.003}};
}
