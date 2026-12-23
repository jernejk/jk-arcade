// The way from the drawn scene to the finished picture. High and Auto draw into
// a buffer that remembers how much brighter than white a lamp is, then finish
// that buffer on the canvas. Low and Saver never come here: they draw straight
// to the canvas, as they always have.
import * as T from './three.mjs';
import {Air,space,spaceOf,measure} from './air.mjs';
import {Wet} from './wet.mjs';
import {Lens} from './lens.mjs';
import {grading,grain} from './grade.mjs';

// One triangle that covers the screen. Two would shade their shared edge twice.
const eye=new T.OrthographicCamera(-1,1,1,-1,0,1);
const cover=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
const vertexShader=`varying vec2 at;
void main(){at=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;

// The buffer holds display values. Light adds up only after they are decoded.
// Above white the curve goes on as a straight line: glows lie on each other in
// display values, and on a curve that steep three soft ones made a searchlight.
const maths=`
vec3 decode(vec3 c){
 c=max(c,0.);
 return mix(pow((min(c,1.)+.055)/1.055,vec3(2.4)),c/12.92,vec3(lessThanEqual(c,vec3(.04045))))+max(c-1.,0.)*2.27;
}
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
export function buffer(gpu,width,height,samples){
 const target=new T.WebGLRenderTarget(width,height,{
  type:deep(gpu)?T.HalfFloatType:T.UnsignedByteType,colorSpace:T.SRGBColorSpace,
  samples,depthTexture:new T.DepthTexture(width,height)
 });
 target.isXRRenderTarget=true;
 // Eight bits with that colour space would become an sRGB texture, and the
 // hardware would encode the shaders' values a second time.
 if(!deep(gpu))target.texture.internalFormat='RGBA8';
 return target;
}
// How many samples a pixel of such a buffer can have. The general limit of a card
// says nothing about that: a format that knows more than white often takes fewer,
// on some phones none at all. Colour and depth need the same number.
export function samplesOf(gpu){
 const gl=gpu.getContext(),most=format=>gl.getInternalformatParameter(gl.RENDERBUFFER,format,gl.SAMPLES)?.[0]??0;
 return Math.min(4,most(deep(gpu)?gl.RGBA16F:gl.RGBA8),most(gl.DEPTH_COMPONENT24));
}
// Whether the card really draws into it. With samples there are two sides, one to
// draw on and one to read from. A lost context says no to everything: that is no
// answer.
export function sound(gpu,target){
 const gl=gpu.getContext(),before=gpu.getRenderTarget();
 const whole=()=>gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
 gpu.setRenderTarget(target);
 let good=whole();
 if(good&&target.samples){
  gpu.state.bindFramebuffer(gl.FRAMEBUFFER,gpu.properties.get(target).__webglFramebuffer);
  good=whole();
 }
 gpu.setRenderTarget(before);
 return good||gl.isContextLost();
}
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
// How fast the haze thins with height, per metre.
const thin='.028';
const sheet=(gpu,width,height)=>new T.WebGLRenderTarget(Math.max(1,width),Math.max(1,height),
 {type:deep(gpu)?T.HalfFloatType:T.UnsignedByteType,depthBuffer:false});

// Light that spills around lamps. Halve the picture several times, keeping only
// what burns, then add the steps up again from the smallest: a tight core with
// a wide, soft edge, for less than one full-size blur.
class Bloom{
 // From how bright on a colour counts as a lamp, 1 being white.
 constructor(run,from){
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
}`,{from:{value:null},px:{value:new T.Vector2()},cut:{value:new T.Vector2(from,.2)}});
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
 // The first step has some four or five hundred lines, however fine the screen
 // is. A glow then looks as wide on a phone as on a desk, and costs less there.
 fit(gpu,width,height){
  const first=height>1200?2:1;
  for(let i=0;i<6;i++){
   const w=width>>i+first,h=height>>i+first;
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
  // An old card may only have buffers of eight bits. There nothing is brighter
  // than white, and neither the depth passes nor the lens have what they need.
  this.deep=deep(gpu);
  // Whether the effects that look into the depth of the scene are in use.
  this.looksIn=false;
  // Samples per pixel, once the card has been asked. And whether there is a
  // graphics context to ask.
  this.samples=null;this.lost=false;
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
  this.bloom=new Bloom(this.run,this.deep?1:.8);this.air=new Air(this.run,pass);this.wet=new Wet(this.run,pass);
  // How strong each effect is right now. At 0 an effect costs nothing.
  this.contact=this.shafts=this.gloss=0;
  const finish=`varying vec2 at;
uniform sampler2D scene,spill,nearby,beams,mirror;uniform highp sampler2D depth;
uniform float bloom,contact,gloss;
uniform vec4 haze,glare,over,beam,tone;uniform vec3 toSun,low,light;
${space}${grading}${grain}
// Contact shading and reflections come at half size. Take them from the
// neighbours at the same distance, or what lies behind a ship would leave a rim
// around it.
float open=1.;vec4 glass=vec4(0.);
void gather(float z,bool wet){
 vec2 p=at*vec2(textureSize(nearby,0))-.5,f=fract(p);
 ivec2 low=ivec2(floor(p)),end=textureSize(nearby,0)-1;
 float all=0.;open=0.;
 for(int i=0;i<4;i++){
  ivec2 o=ivec2(i&1,i>>1),q=clamp(low+o,ivec2(0),end);
  vec2 t=texelFetch(nearby,q,0).rg,w=mix(1.-f,f,vec2(o));
  float k=(w.x*w.y+.001)/(.01+abs(t.g-z)/z);
  open+=t.r*k;all+=k;
  if(wet){vec4 m=texelFetch(mirror,q,0);if(m.a>=0.)glass+=vec4(m.rgb,1.)*k;}
 }
 open/=all;
}
// Air is thick near the ground and thins out above it. Toward the sun it glows.
vec3 breathe(vec3 c,float z){
 vec3 p=place(at,z);
 float far=length(p),rise=dot(p,over.xyz)*${thin},thick=far*exp(-max(0.,over.w)*${thin});
 if(abs(rise)>.001)thick*=(1.-exp(-rise))/rise;
 float toward=max(0.,dot(p,toSun)/far);
 toward*=toward;toward*=toward;
 return mix(c,mix(haze.rgb,glare.rgb,toward*glare.a),1.-exp(-thick*haze.a));
}
void main(){
 ivec2 pixel=ivec2(gl_FragCoord.xy);
 vec4 own=texelFetch(scene,pixel,0);
 vec3 c=decode(own.rgb);
 float d=texelFetch(depth,pixel,0).r,air=1.;
 if(d<1.){
  float z=metres(d),wet=gloss*max(0.,1.-own.a);
  // A shaft is lit dust. Between the lens and the road just ahead there is none.
  air-=exp(-z*.012);
  if(contact>0.||wet>0.)gather(z,wet>0.);
  // Light of its own fills a corner. Only what is lit from outside darkens.
  if(contact>0.)c*=mix(vec3(1.),mix(vec3(.16,.17,.26),vec3(1.),open),contact*(1.-smoothstep(.55,1.15,top(c))));
  if(glass.a>0.){
   // Looking down into water one sees the ground, far ahead it is a mirror.
   float down=clamp(-dot(normalize(place(at,z)),over.xyz),0.,1.),share=wet*(.1+.9*pow(1.-down,2.6));
   c=c*(1.-share*.6)+glass.rgb/glass.a*share;
  }
  if(haze.a>0.)c=breathe(c,z);
 }
 c+=texture2D(spill,at).rgb*bloom;
 if(beam.a>0.)c+=beam.rgb*(beam.a*air*texture2D(beams,at).r);
#ifdef LIGHT_ONLY
 gl_FragColor=vec4(c,1.);
#else
 gl_FragColor=vec4(develop(c,tone,low,light,length(at-.5)*1.4142)+grain()/255.,1.);
#endif
}`,uniforms={scene:{value:null},spill:{value:null},bloom:{value:0},
   tone:{value:new T.Vector4(1,1,1,0)},low:{value:new T.Vector3(1,1,1)},light:{value:new T.Vector3(1,1,1)},
   nearby:{value:null},beams:{value:null},mirror:{value:null},depth:{value:null},contact:{value:0},gloss:{value:0},
   haze:{value:new T.Vector4()},glare:{value:new T.Vector4()},over:{value:new T.Vector4()},beam:{value:new T.Vector4()},
   toSun:{value:new T.Vector3()},...spaceOf()};
  this.finish=pass(finish,uniforms);
  // The same picture before the grade, for the lens to look at.
  this.plate=pass(finish,uniforms,{defines:{LIGHT_ONLY:''}});
  this.lens=new Lens(this.run,pass,uniforms);
 }
 // Take the size of the canvas, whatever it is by now. Buffers of the right size
 // are left alone. False when this card cannot draw into any.
 fit(){
  const {x,y}=this.gpu.getDrawingBufferSize(this.size),fits=this.main?.width===x&&this.main.height===y;
  if(!fits){
   if(!this.build(x,y))return false;
   this.bloom.fit(this.gpu,x,y);
  }
  if(this.deep&&this.looksIn&&!(fits&&this.air.half)){this.air.fit(x,y);this.wet.fit(x,y)}
  return true;
 }
 // As smooth as the card says it can. Should it refuse after all, take one without
 // smoothing. An incomplete buffer stays black and says nothing.
 build(width,height){
  const {gpu,finish:{uniforms}}=this;
  this.samples??=samplesOf(gpu);
  for(;;){
   this.main?.dispose();this.corner?.dispose();
   this.main=buffer(gpu,width,height,this.samples);this.corner=buffer(gpu,4,4,this.samples);
   if(sound(gpu,this.main))break;
   if(!this.samples){this.free();return false}
   this.samples=0;
  }
  uniforms.scene.value=this.main.texture;uniforms.depth.value=this.main.depthTexture;
  return true;
 }
 // Keep only what the effects in use need: all of it, all but the depth passes,
 // or nothing.
 equip(on,looksIn){
  this.on=on;this.looksIn=looksIn;
  if(!on)this.free();
  else if(!looksIn){this.air.free();this.wet.free()}
 }
 draw(scene,cam,sun){
  const {air,lens,gpu:{info},finish:{uniforms}}=this;
  this.fit();
  // Count the whole picture, not only its last pass.
  info.autoReset=false;info.reset();
  this.gpu.setRenderTarget(this.main);
  this.paint(scene,cam);
  uniforms.bloom.value=this.spill;
  uniforms.spill.value=this.bloom.draw(this.main);
  measure(uniforms,cam);
  // The sky's own up and its sun, as this camera sees them.
  const view=cam.matrixWorldInverse.elements;
  uniforms.over.value.set(view[4],view[5],view[6],cam.matrixWorld.elements[13]);
  const to=uniforms.toSun.value.copy(sun).transformDirection(cam.matrixWorldInverse);
  let beams=0;
  if(this.shafts>0&&to.z<0){
   // Where the sun stands in the picture. Its shafts leave with it.
   const p=cam.projectionMatrix.elements,x=(p[0]*to.x+p[8]*to.z)/-to.z,y=(p[5]*to.y+p[9]*to.z)/-to.z;
   air.sun.set(x*.5+.5,y*.5+.5,0,0);
   beams=this.shafts*(1-smooth(.9,1.7,Math.max(Math.abs(x),Math.abs(y))));
  }
  if(this.looksIn&&!this.asked){
   // Shafts and wet road come and go with the light. Ask for their shaders now: the
   // browser builds them on the side, and nobody waits when the first of them shows.
   this.asked=true;this.gpu.setRenderTarget(this.bloom.steps[0]);
   for(const material of [air.look,air.calm,air.sky,air.smear,this.wet.look,this.wet.pull]){this.quad.material=material;this.gpu.compile(this.quad,eye)}
  }
  const near=air.half&&(this.contact>0||beams>0||this.gloss>0)?air.draw(this.main,cam,this.contact,beams):null;
  uniforms.contact.value=near?this.contact:0;
  uniforms.gloss.value=near?this.gloss:0;
  uniforms.nearby.value=near?.texture??null;
  uniforms.mirror.value=near&&this.gloss>0?this.wet.draw(this.main,near.texture,this.bloom.steps[3].texture,cam,uniforms.over.value,uniforms.haze.value):null;
  uniforms.beam.value.w=near?beams:0;
  uniforms.beams.value=near&&beams?air.quarter[0].texture:null;
  if(this.deep&&!this.ready){
   // The first boost of a race must not wait for a shader. Look through the lens
   // once now, while the game still loads, and draw the real picture over it.
   this.ready=true;
   this.look();lens.prepare(cam);
  }
  if(this.deep&&lens.on){this.look();lens.draw(cam)}
  else this.run(this.finish,null);
  info.autoReset=true;
 }
 // Lay the picture on a sheet for the lens, before the grade.
 look(){this.run(this.plate,this.lens.sheet(this.main.texture.type,this.main.width,this.main.height))}
 // The air of this moment: its colour, how thick it is per metre, the colour of
 // the sun and how far that spreads through it.
 breathe(colour,thick,sun,spread){
  const {haze,glare,beam}=this.finish.uniforms;
  haze.value.set(colour.r,colour.g,colour.b,thick);
  glare.value.set(sun.r,sun.g,sun.b,spread);
  beam.value.set(sun.r,sun.g,sun.b,beam.value.w);
 }
 grade(look){
  const {tone,low,light}=this.finish.uniforms;
  tone.value.set(look.exposure,look.contrast,look.colour,look.edge);
  low.value.fromArray(look.low);light.value.fromArray(look.light);
 }
 // Draw where nobody looks, but into the same kind of buffer: a graphics
 // pipeline is built for one format and one number of samples.
 rehearse(scene,cam){
  if(this.lost)return;
  const before=this.gpu.getRenderTarget();
  try{
   if(!this.fit())return;
   this.gpu.setRenderTarget(this.corner);this.paint(scene,cam);
  }finally{this.gpu.setRenderTarget(before)}
 }
 free(){
  this.main?.dispose();this.corner?.dispose();
  this.main=this.corner=null;
  this.bloom.free();this.air.free();this.wet.free();this.lens.free();
 }
 // The graphics context is gone, with all that was built in it. Let go of it now:
 // the next context would not know these things. That one is asked anew.
 lose(){this.free();this.lost=true}
 restore(){this.lost=false;this.samples=null;this.ready=this.asked=false}
}
