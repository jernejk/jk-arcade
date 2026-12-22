// The way from the drawn scene to the finished picture. High and Auto draw into
// a buffer that remembers how much brighter than white a lamp is, then finish
// that buffer on the canvas. Low and Saver never come here: they draw straight
// to the canvas, as they always have.
import * as T from './three.mjs';

// One triangle that covers the screen. Two would shade their shared edge twice.
const eye=new T.OrthographicCamera(-1,1,1,-1,0,1);
const cover=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
const vertexShader=`varying vec2 at;
void main(){at=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;

export function pass(fragmentShader,uniforms,defines={}){
 return new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,defines,
  depthTest:false,depthWrite:false,blending:T.NoBlending,toneMapped:false});
}

// Every shader in the game, our own included, asks its target for the output
// colour space. Only a headset's target may answer sRGB, so this one says that
// it is one. The scene then writes exactly the numbers it writes to the canvas,
// fog and glows blend as they always did, and values above white survive.
export function buffer(gpu,width,height){
 const deep=gpu.extensions.has('EXT_color_buffer_float')||gpu.extensions.has('EXT_color_buffer_half_float');
 const target=new T.WebGLRenderTarget(width,height,{
  type:deep?T.HalfFloatType:T.UnsignedByteType,colorSpace:T.SRGBColorSpace,
  samples:Math.min(4,gpu.capabilities.maxSamples),depthTexture:new T.DepthTexture(width,height)
 });
 target.isXRRenderTarget=true;
 // Eight bits with that colour space would become an sRGB texture, and the
 // hardware would encode the shaders' values a second time.
 if(!deep)target.texture.internalFormat='RGBA8';
 return target;
}

export class Picture{
 constructor(gpu,paint){
  this.gpu=gpu;this.paint=paint;this.on=false;
  this.size=new T.Vector2();
  this.quad=new T.Mesh(cover);
  this.quad.frustumCulled=false;this.quad.matrixAutoUpdate=false;
  this.finish=pass(`uniform sampler2D scene;
void main(){gl_FragColor=vec4(texelFetch(scene,ivec2(gl_FragCoord.xy),0).rgb,1.);}`,{scene:{value:null}});
 }
 // Take the size of the canvas, whatever it is by now. A buffer of the right
 // size is left alone.
 fit(){
  const {x,y}=this.gpu.getDrawingBufferSize(this.size);
  if(!this.main){
   this.main=buffer(this.gpu,x,y);
   this.corner=buffer(this.gpu,4,4);
   this.finish.uniforms.scene.value=this.main.texture;
  }else if(this.main.width!==x||this.main.height!==y)this.main.setSize(x,y);
 }
 run(material,target){
  this.quad.material=material;
  this.gpu.setRenderTarget(target);
  this.paint(this.quad,eye);
 }
 draw(scene,cam){
  const {gpu}=this,{info}=gpu;
  this.fit();
  // Count the whole picture, not only its last pass.
  info.autoReset=false;info.reset();
  gpu.setRenderTarget(this.main);
  this.paint(scene,cam);
  this.run(this.finish,null);
  info.autoReset=true;
 }
 // Draw where nobody looks, but into the same kind of buffer: a graphics
 // pipeline is built for one format and one number of samples.
 rehearse(scene,cam){
  this.fit();
  this.gpu.setRenderTarget(this.corner);
  this.paint(scene,cam);
  this.gpu.setRenderTarget(null);
 }
 free(){
  this.main?.dispose();this.corner?.dispose();
  this.main=this.corner=null;
 }
}
