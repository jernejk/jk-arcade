// What lies between the lens and the world, read from the depth of the finished
// scene: soft contact shading where things meet, and shafts of light where the
// sun stands behind them. Everything here is half or a quarter of the size.
import * as T from './three.mjs';

// Turn a depth back into metres and a pixel into a point in view space. The
// menus shift the lens sideways, so its centre is part of the sum.
export const space=`
uniform vec2 lens;uniform vec4 ray;
float metres(float d){return lens.x*lens.y/(lens.y-d*(lens.y-lens.x));}
vec3 place(vec2 at,float z){return vec3(((at*2.-1.)*ray.xy+ray.zw)*z,-z);}
`;
export function spaceOf(){return {lens:{value:new T.Vector2()},ray:{value:new T.Vector4()}}}
export function measure(uniforms,camera){
 const p=camera.projectionMatrix.elements;
 uniforms.lens.value.set(camera.near,camera.far);
 uniforms.ray.value.set(1/p[0],1/p[5],p[8]/p[0],p[9]/p[5]);
}

// Beyond this many metres a corner is smaller than a pixel.
const last=260;

export class Air{
 constructor(run,pass){
  this.run=run;this.shared=spaceOf();
  const {lens,ray}=this.shared;
  // Red is how open a point is to the air around it, green its distance.
  this.look=pass(`varying vec2 at;uniform highp sampler2D depth;uniform vec2 px;uniform vec4 size;
${space}
// A depth belongs to the middle of its texel. On a road seen from low down, half
// a texel is a step.
vec2 snap(vec2 p){return (floor(p/px)+.5)*px;}
vec3 spot(vec2 p){p=snap(p);return place(p,metres(textureLod(depth,p,0.).r));}
void main(){
 vec2 own=snap(at-px*.5);
 vec3 c=spot(own);
 float z=-c.z;
 if(z>${last.toFixed(1)}||size.w<=0.){gl_FragColor=vec4(1.,z,0.,1.);return;}
 // The nearer neighbour on each side belongs to the same surface.
 vec3 l=spot(own-vec2(px.x,0.)),r=spot(own+vec2(px.x,0.)),b=spot(own-vec2(0.,px.y)),t=spot(own+vec2(0.,px.y));
 vec3 dx=abs(l.z-c.z)<abs(r.z-c.z)?c-l:r-c,dy=abs(b.z-c.z)<abs(t.z-c.z)?c-b:t-c;
 vec3 n=normalize(cross(dx,dy));
 // Sixteen fixed turns, each once in a square of four by four. The next pass averages
 // over just such a square, so that no grain is left.
 ivec2 cell=ivec2(gl_FragCoord.xy)&3;
 int both=cell.x^cell.y;
 float turn=float((both&1)<<3|(cell.y&1)<<2|(both&2)|(cell.y&2)>>1)*.3926991;
 // A ship meets the road within an arm's length, a tower within a storey.
 float metre=size.x*(1.+z*.022),room=metre*metre,sum=0.;
 vec2 spread=min(vec2(size.y,size.z)*metre/z,vec2(.16));
 for(int i=0;i<9;i++){
  float k=(float(i)+.6)/9.,a=turn+float(i)*2.3999632;
  vec3 v=spot(own+vec2(cos(a),sin(a))*spread*k)-c;
  float vv=dot(v,v),near=max(0.,1.-vv/room);
  sum+=near*near*max(0.,dot(v,n)-.03-z*.0016)/(sqrt(vv)+.05);
 }
 float open=1.-sum*.34;
 open=max(0.,open)*max(0.,open);
 gl_FragColor=vec4(mix(open,1.,smoothstep(${(last/2).toFixed(1)},${last.toFixed(1)},z)),z,0.,1.);
}`,{depth:{value:null},px:{value:new T.Vector2()},size:{value:new T.Vector4()},lens,ray});
  this.calm=pass(`varying vec2 at;uniform sampler2D from;
void main(){
 ivec2 p=ivec2(gl_FragCoord.xy),end=textureSize(from,0)-1;
 vec2 own=texelFetch(from,p,0).rg;
 float sum=0.,all=0.;
 for(int y=-1;y<3;y++)for(int x=-1;x<3;x++){
  vec2 t=texelFetch(from,clamp(p+ivec2(x,y),ivec2(0),end),0).rg;
  float k=max(.0001,1.-abs(t.g-own.g)*(6./(1.+own.g*.35)));
  sum+=t.r*k;all+=k;
 }
 gl_FragColor=vec4(sum/all,own.g,0.,1.);
}`,{from:{value:null}});
  // Light that passes the edges of houses and bridges. Smear the open sky near
  // the sun away from it, in two goes: twelve steps, then twelve between those.
  this.sky=pass(`varying vec2 at;uniform sampler2D from;uniform vec4 sun;uniform float wide;
void main(){
 vec2 way=(sun.xy-at)*vec2(wide,1.);
 float open=smoothstep(300.,700.,texture2D(from,at).g);
 gl_FragColor=vec4(open*exp(-dot(way,way)*7.),0.,0.,1.);
}`,{from:{value:null},sun:{value:new T.Vector4()},wide:{value:1}});
  this.smear=pass(`varying vec2 at;uniform sampler2D from;uniform vec4 sun;uniform float span;
void main(){
 vec2 way=(sun.xy-at)*span/12.;float sum=0.,all=0.;
 for(int i=0;i<12;i++){
  float k=1.-float(i)/16.;
  sum+=texture2D(from,at+way*float(i)).r*k;all+=k;
 }
 gl_FragColor=vec4(sum/all,0.,0.,1.);
}`,{from:{value:null},sun:this.sky.uniforms.sun,span:{value:1}});
  this.sun=this.sky.uniforms.sun.value;
 }
 fit(gpu,width,height){
  const make=(w,h,format)=>new T.WebGLRenderTarget(Math.max(1,w),Math.max(1,h),{type:T.HalfFloatType,format,depthBuffer:false});
  const w=width+1>>1,h=height+1>>1;
  if(!this.half){
   this.half=[0,1].map(()=>{
    const target=make(w,h,T.RGFormat);
    target.texture.minFilter=target.texture.magFilter=T.NearestFilter;
    return target;
   });
   this.quarter=[0,1].map(()=>make(w>>1,h>>1,T.RedFormat));
   return;
  }
  for(const target of this.half)target.setSize(w,h);
  for(const target of this.quarter)target.setSize(Math.max(1,w>>1),Math.max(1,h>>1));
 }
 // `contact` and `shafts` say how strong each effect is; at 0 it costs nothing.
 // Returns the textures for the last pass.
 draw(main,camera,contact,shafts){
  const {look,calm,sky,smear,half,quarter,run,shared}=this;
  measure(shared,camera);
  look.uniforms.depth.value=main.depthTexture;
  look.uniforms.px.value.set(1/main.width,1/main.height);
  const p=camera.projectionMatrix.elements,radius=2.6;
  look.uniforms.size.value.set(radius,p[0]/2,p[5]/2,contact);
  run(look,half[0]);
  let depth=half[0];
  if(contact>0){
   calm.uniforms.from.value=half[0].texture;
   run(calm,depth=half[1]);
  }
  if(shafts>0){
   sky.uniforms.from.value=depth.texture;sky.uniforms.wide.value=main.width/main.height;
   run(sky,quarter[0]);
   smear.uniforms.from.value=quarter[0].texture;smear.uniforms.span.value=.62;
   run(smear,quarter[1]);
   smear.uniforms.from.value=quarter[1].texture;smear.uniforms.span.value=.62/12;
   run(smear,quarter[0]);
  }
  return depth;
 }
 free(){
  for(const target of [...this.half||[],...this.quarter||[]])target.dispose();
  this.half=this.quarter=null;
 }
}
