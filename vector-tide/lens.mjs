// The glass in front of the picture. Speed smears its edges, a shock wave runs
// through it, and a portrait keeps only its subject sharp. All three work on
// light that the grade has not seen yet: a lamp at speed draws a bright line, and
// a lamp out of focus is a bright disc. While nobody asks for them, the picture
// is finished in one go and nothing here is drawn.
import * as T from './three.mjs';
import {space,spaceOf,measure} from './air.mjs';
import {grading,grain} from './grade.mjs';

// So many ships stay sharp at speed: one's own and the closest rivals.
const kept=4;
// Points in the disc that a portrait's backdrop spreads over.
const points=40;

const last=`
uniform vec4 tone;uniform vec3 low,light;
${grading}${grain}
void show(vec3 c){gl_FragColor=vec4(develop(c,tone,low,light,length(at-.5)*1.4142)+grain()/255.,1.);}
`;

export class Lens{
 constructor(run,pass,{tone,low,light,depth}){
  this.run=run;
  // rush   0 to 1, how far speed smears the edges of the picture
  // shock  0 to 1, the age of a ripple that starts at x, y (-1 to 1 each)
  // focus  metres to the subject of a portrait, and how soft the rest may get
  this.rush=this.shock=this.x=this.y=this.focus=this.soft=0;
  const shape={value:new T.Vector2(1,1)};
  this.moving=pass(`varying vec2 at;uniform sampler2D from;uniform vec2 shape,mid;
uniform vec4 wave;uniform vec2 crest;uniform float rush;uniform vec3 keep[${kept}];
${last}
void main(){
 vec2 bend=vec2(0.);float ring=0.;
 if(crest.x>0.){
  // One smooth crest. It magnifies what lies under it, like a drop that runs
  // outwards, and splits the light a little.
  vec2 away=(at-wave.xy)*shape;
  float r=length(away),k=(r-wave.z)/crest.y;
  ring=crest.x*exp(-k*k);
  bend=away/max(r,.0001)/shape*k*ring*wave.w;
 }
 vec3 c=textureLod(from,at-bend,0.).rgb;
 if(ring>.02)c=vec3(textureLod(from,at-bend*1.2,0.).r,c.g,textureLod(from,at-bend*.8,0.).b);
 if(rush>0.){
  vec2 way=at-mid;
  // Clear in the middle, where the road and the race are, and around each ship.
  float much=rush*smoothstep(.6,1.35,length(way)*2.);
  for(int i=0;i<${kept};i++)much*=smoothstep(1.,1.8,length((at-keep[i].xy)*shape)/keep[i].z);
  way*=much*.17;
  float far=length(way*vec2(textureSize(from,0)));
  if(far>.5){
   // Twenty looks at most. The wider they stand apart, the smaller the version of
   // the picture they read, so that a thin bright line leaves no gaps.
   float count=min(20.,ceil(far)),lod=log2(max(1.,far/count));
   vec3 sum=c;
   for(float i=1.;i<=count;i++)sum+=textureLod(from,at-bend-way*(i/count),lod).rgb;
   c=sum/(count+1.);
  }
 }
 show(c*(1.+ring*.4)+ring*vec3(.012,.018,.024));
}`,{from:{value:null},shape,mid:{value:new T.Vector2(.5,.5)},wave:{value:new T.Vector4()},crest:{value:new T.Vector2()},rush:{value:0},
   keep:{value:Array.from({length:kept},()=>new T.Vector3())},tone,low,light});
  // Every point spreads to the size of its own disc. What is sharp never spills
  // over what lies behind it, so a ship keeps a clean outline.
  this.still=pass(`varying vec2 at;uniform sampler2D from;uniform highp sampler2D depth;uniform vec2 shape;uniform vec3 focus;
${space}${last}
float soft(float d){return d>=1.?1.:clamp((1.-focus.x/metres(d))*1.75-.55,0.,1.);}
void main(){
 ivec2 pixel=ivec2(gl_FragCoord.xy);
 vec3 c=texelFetch(from,pixel,0).rgb;
 float own=soft(texelFetch(depth,pixel,0).r);
 if(own>0.){
  float all=1.;
  for(int i=0;i<${points};i++){
   float k=sqrt((float(i)+.5)/${points}.),a=float(i)*2.3999632;
   vec2 p=at+vec2(cos(a),sin(a))/shape*(k*focus.y);
   float w=smoothstep(k-.22,k+.02,min(own,soft(textureLod(depth,p,0.).r)));
   c+=textureLod(from,p,focus.z).rgb*w;all+=w;
  }
  c/=all;
 }
 show(c);
}`,{from:{value:null},depth,shape,focus:{value:new T.Vector3()},tone,low,light,...spaceOf()});
 }
 get on(){return this.rush>0||this.shock>0||this.focus>0}
 // Start a new list of ships that stay sharp.
 forget(){for(const ship of this.moving.uniforms.keep.value)ship.set(-9,-9,.01);this.count=0}
 // Where a ship stands in the picture, and its size, both 0 to 1.
 keep(x,y,size){if(this.count<kept)this.moving.uniforms.keep.value[this.count++].set(x,y,size)}
 // The sheet that the picture is laid on before the lens looks at it, together
 // with its smaller versions.
 sheet(type,width,height){
  if(this.target)this.target.setSize(width,height);
  else this.target=new T.WebGLRenderTarget(width,height,{type,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  return this.target;
 }
 draw(camera){
  const {target,focus}=this,material=focus>0?this.still:this.moving,{uniforms}=material;
  uniforms.from.value=target.texture;
  uniforms.shape.value.set(target.width/target.height,1);
  if(focus>0){
   measure(uniforms,camera);
   // As for the smear: the wider the points lie apart, the smaller the version of
   // the picture they read.
   const radius=this.soft*.0125*Math.min(1,target.width/target.height),apart=radius*target.height*Math.sqrt(Math.PI/points);
   uniforms.focus.value.set(focus,radius,Math.max(0,Math.log2(apart)-.5));
  }else{
   const p=camera.projectionMatrix.elements,age=this.shock;
   // Where the lens points, a little lifted: a racing camera looks down at the road.
   uniforms.mid.value.set(.5-.5*p[8],.55-.5*p[9]);
   uniforms.rush.value=this.rush;
   // The ripple starts fast, slows down and leaves the picture as it fades. Its
   // strength goes by the shorter side, or it would shake a phone twice as hard.
   const wide=target.width/target.height,short=Math.min(1,wide);
   uniforms.wave.value.set(this.x*.5+.5,this.y*.5+.5,.6*Math.hypot(wide,1)*(1-(1-age)**1.6),.036*short);
   uniforms.crest.value.set(age>0?Math.min(1,age*9)*(1-age)**1.5:0,(.055+.07*age)*short);
  }
  this.run(material,null);
 }
 // Use both ways to look once, so that their shaders are there when needed.
 prepare(camera){
  const {focus}=this;
  this.focus=0;this.draw(camera);
  this.focus=1;this.draw(camera);
  this.focus=focus;
  if(!this.on)this.free();
 }
 free(){this.target?.dispose();this.target=null}
}
