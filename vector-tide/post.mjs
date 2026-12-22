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

// The buffer holds display values. Light adds up only after they are decoded.
const maths=`
vec3 decode(vec3 c){c=max(c,0.);return mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,vec3(lessThanEqual(c,vec3(.04045))));}
vec3 encode(vec3 c){return mix(1.055*pow(max(c,0.),vec3(1./2.4))-.055,c*12.92,vec3(lessThanEqual(c,vec3(.0031308))));}
float top(vec3 c){return max(c.r,max(c.g,c.b));}
`;

export function pass(fragmentShader,uniforms,options={}){
 return new T.ShaderMaterial({vertexShader,fragmentShader:maths+fragmentShader,uniforms,
  depthTest:false,depthWrite:false,blending:T.NoBlending,toneMapped:false,...options});
}

// Every shader in the game, our own included, asks its target for the output
// colour space. Only a headset's target may answer sRGB, so this one says that
// it is one. The scene then writes exactly the numbers it writes to the canvas,
// fog and glows blend as they always did, and values above white survive.
const deep=gpu=>gpu.extensions.has('EXT_color_buffer_float')||gpu.extensions.has('EXT_color_buffer_half_float');
export function buffer(gpu,width,height){
 const target=new T.WebGLRenderTarget(width,height,{
  type:deep(gpu)?T.HalfFloatType:T.UnsignedByteType,colorSpace:T.SRGBColorSpace,
  samples:Math.min(4,gpu.capabilities.maxSamples),depthTexture:new T.DepthTexture(width,height)
 });
 target.isXRRenderTarget=true;
 // Eight bits with that colour space would become an sRGB texture, and the
 // hardware would encode the shaders' values a second time.
 if(!deep(gpu))target.texture.internalFormat='RGBA8';
 return target;
}
const sheet=(gpu,width,height)=>new T.WebGLRenderTarget(Math.max(1,width),Math.max(1,height),
 {type:deep(gpu)?T.HalfFloatType:T.UnsignedByteType,depthBuffer:false});

// Light that spills around lamps. Halve the picture several times, keeping only
// what burns, then add the steps up again from the smallest: a tight core with
// a wide, soft edge, for less than one full-size blur.
class Bloom{
 constructor(run){
  this.run=run;this.steps=[];
  this.take=pass(`varying vec2 at;uniform sampler2D from;uniform vec2 px,cut;
vec4 lamp(vec2 p){
 vec3 c=min(decode(texture2D(from,p).rgb),12.);
 float v=top(c),knee=clamp(v-cut.x+cut.y,0.,2.*cut.y);
 c*=max(knee*knee/(4.*cut.y+.0001),v-cut.x)/max(v,.0001);
 // One very bright pixel must not flash through the whole neighbourhood.
 return vec4(c,1.)/(1.+top(c));
}
void main(){
 vec4 sum=lamp(at+px*vec2(-1,-1))+lamp(at+px*vec2(1,-1))+lamp(at+px*vec2(-1,1))+lamp(at+px*vec2(1,1));
 gl_FragColor=vec4(sum.rgb/sum.a,1.);
}`,{from:{value:null},px:{value:new T.Vector2()},cut:{value:new T.Vector2(1,.2)}});
  this.down=pass(`varying vec2 at;uniform sampler2D from;uniform vec2 px;
void main(){
 vec3 sum=texture2D(from,at).rgb*4.;
 sum+=texture2D(from,at+px).rgb+texture2D(from,at-px).rgb+texture2D(from,at+vec2(px.x,-px.y)).rgb+texture2D(from,at+vec2(-px.x,px.y)).rgb;
 gl_FragColor=vec4(sum/8.,1.);
}`,{from:{value:null},px:{value:new T.Vector2()}});
  this.up=pass(`varying vec2 at;uniform sampler2D from;uniform vec2 px;uniform float gain;
void main(){
 vec3 sum=texture2D(from,at+vec2(-px.x*2.,0.)).rgb+texture2D(from,at+vec2(px.x*2.,0.)).rgb
  +texture2D(from,at+vec2(0.,px.y*2.)).rgb+texture2D(from,at+vec2(0.,-px.y*2.)).rgb;
 sum+=2.*(texture2D(from,at+px).rgb+texture2D(from,at-px).rgb+texture2D(from,at+vec2(px.x,-px.y)).rgb+texture2D(from,at+vec2(-px.x,px.y)).rgb);
 gl_FragColor=vec4(sum/12.*gain,1.);
}`,{from:{value:null},px:{value:new T.Vector2()},gain:{value:.78}},
   {blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,transparent:true});
 }
 fit(gpu,width,height){
  for(let i=0;i<6;i++){
   const w=width>>i+1,h=height>>i+1;
   if(this.steps[i])this.steps[i].setSize(Math.max(1,w),Math.max(1,h));else this.steps[i]=sheet(gpu,w,h);
  }
 }
 draw(source){
  const {steps,take,down,up,run}=this;
  take.uniforms.from.value=source.texture;take.uniforms.px.value.set(1/source.width,1/source.height);
  run(take,steps[0]);
  for(let i=1;i<steps.length;i++){
   const from=steps[i-1];
   down.uniforms.from.value=from.texture;down.uniforms.px.value.set(.5/from.width,.5/from.height);
   run(down,steps[i]);
  }
  for(let i=steps.length-1;i;i--){
   const from=steps[i];
   up.uniforms.from.value=from.texture;up.uniforms.px.value.set(.5/from.width,.5/from.height);
   run(up,steps[i-1]);
  }
  return steps[0].texture;
 }
 free(){for(const step of this.steps)step.dispose();this.steps.length=0}
}

export class Picture{
 constructor(gpu,paint){
  this.gpu=gpu;this.paint=paint;this.on=false;this.spill=0;
  this.size=new T.Vector2();
  this.quad=new T.Mesh(cover);
  this.quad.frustumCulled=false;this.quad.matrixAutoUpdate=false;
  this.run=(material,target)=>{
   this.quad.material=material;
   gpu.setRenderTarget(target);
   gpu.autoClear=!material.transparent;
   paint(this.quad,eye);
   gpu.autoClear=true;
  };
  this.bloom=new Bloom(this.run);
  this.finish=pass(`varying vec2 at;
uniform sampler2D scene,spill;uniform vec2 shoulder;uniform float bloom;
// Below the knee nothing changes. Above it a colour approaches full brightness
// without arriving, all three channels by one factor, so that it keeps its hue.
// White paint stays white. Only a very strong lamp whitens at its core, as a
// tube does.
vec3 roll(vec3 c){
 float v=top(c),knee=shoulder.x;
 if(v<=knee)return c;
 float room=1.-knee,over=(v-knee)/room,to=knee+room*over*inversesqrt(over*over+1.);
 return mix(c*to/v,vec3(to),shoulder.y*smoothstep(3.,14.,v));
}
void main(){
 vec3 c=decode(texelFetch(scene,ivec2(gl_FragCoord.xy),0).rgb);
 c+=texture2D(spill,at).rgb*bloom;
 gl_FragColor=vec4(encode(roll(c)),1.);
}`,{scene:{value:null},spill:{value:null},bloom:{value:.16},shoulder:{value:new T.Vector2(.8,.5)}});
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
  else return;
  this.bloom.fit(this.gpu,x,y);
 }
 draw(scene,cam){
  const {gpu}=this,{info}=gpu;
  this.fit();
  // Count the whole picture, not only its last pass.
  info.autoReset=false;info.reset();
  gpu.setRenderTarget(this.main);
  this.paint(scene,cam);
  this.finish.uniforms.bloom.value=this.spill;
  this.finish.uniforms.spill.value=this.bloom.draw(this.main);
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
  this.bloom.free();
 }
}
