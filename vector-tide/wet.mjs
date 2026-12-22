// Reflections in the road. The deck writes how dry it is into the alpha channel,
// everything solid writes 1. For the wet pixels a ray follows the reflected way
// through the depth of the finished scene and brings back what it meets: neon,
// bridges, rivals, the moon. What stands outside the picture cannot be found.
// There the road shows the colour of the air and the glow of the nearest lamps.
import * as T from './three.mjs';
import {space,spaceOf,measure} from './air.mjs';

const steps=56;

export class Wet{
 constructor(run,pass){
  this.run=run;
  this.look=pass(`varying vec2 at;
uniform sampler2D scene,nearby,spill;uniform highp sampler2D depth;
uniform vec2 px;uniform vec3 up,air;uniform float glow;
${space}
vec2 snap(vec2 p){return (floor(p/px)+.5)*px;}
vec3 spot(vec2 p){return place(p,metres(textureLod(depth,p,0.).r));}
vec2 seen(vec3 p){return ((p.xy/-p.z-ray.zw)/ray.xy)*.5+.5;}
void main(){
 vec2 own=snap(at-px*.5);
 float wet=1.-textureLod(scene,own,0.).a;
 // Less than nothing marks what is not road.
 if(wet<.004){gl_FragColor=vec4(0.,0.,0.,-1.);return;}
 vec3 p=spot(own);
 vec3 l=spot(own-vec2(px.x*2.,0.)),r=spot(own+vec2(px.x*2.,0.)),b=spot(own-vec2(0.,px.y*2.)),t=spot(own+vec2(0.,px.y*2.));
 vec3 dx=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p,dy=abs(b.z-p.z)<abs(t.z-p.z)?p-b:t-p;
 vec3 n=normalize(cross(dx,dy));
 // Where a ship covers the neighbours the road is taken to be level.
 if(dot(n,up)<.6)n=up;
 vec3 way=reflect(normalize(p),n);
 // Walk in the picture, not in the world: every step then covers as many pixels.
 float reach=way.z>0.?min(400.,(-p.z-1.5)/way.z):400.;
 vec3 end=p+way*reach;
 vec2 go=seen(end)-own;
 float ka=-1./p.z,kb=-1./end.z;
 vec2 rim=(step(0.,go)-own)/(abs(go)+1e-6)*sign(go+1e-9);
 float all=min(1.,min(rim.x,rim.y));
 // Begin a few pixels away, or the road would find itself. The rail is close and
 // thin, so the first steps are the shortest.
 float first=min(all,6.*px.y/(length(go)+1e-6)),from=first,to=all*.999,last=-p.z;
 bool met=false;
 for(int i=0;i<${steps}&&!met;i++){
  float x=float(i)/${steps-1}.,s=mix(first,all*.999,x*(.2+.8*x)),mine=1./mix(ka,kb,s);
  float there=textureLod(nearby,own+go*s,0.).g;
  if(there<mine&&there>min(last,mine)-1.6-mine*.015){
   // Halve the last step until ray and surface touch. If they never do, the ray
   // only passes behind something thin.
   float a=from,b=s;
   for(int j=0;j<5;j++){
    float m=(a+b)*.5;
    if(textureLod(nearby,own+go*m,0.).g<1./mix(ka,kb,m))b=m;else a=m;
   }
   mine=1./mix(ka,kb,b);
   met=mine-textureLod(nearby,own+go*b,0.).g<.8+mine*.03;
   if(met)to=b;
  }
  from=s;last=mine;
 }
 vec2 q=own+go*to;
 vec3 c=air;
 // Nothing in the way: then it is the sky, as far as the picture shows it.
 if(met||textureLod(nearby,q,0.).g>390.){
  vec2 edge=smoothstep(vec2(0.),vec2(.07,.16),min(q,1.-q));
  vec3 found=decode(textureLod(scene,q,0.).rgb);
  // Take the edge off what burns. A streak of the full moon would be a white box.
  c=mix(air,found/(1.+.22*top(found)),edge.x*edge.y);
 }
 c+=textureLod(spill,q,0.).rgb*glow;
 // The longer the way, the more the rough road pulls the light apart.
 gl_FragColor=vec4(c,length(q-own)*mix(.4,.14,smoothstep(.25,.85,wet)));
}`,{scene:{value:null},nearby:{value:null},spill:{value:null},depth:{value:null},px:{value:new T.Vector2()},
    up:{value:new T.Vector3()},air:{value:new T.Vector3()},glow:{value:.6},...spaceOf()});
  // Pull upright streaks, in two goes: nine short steps, then nine long ones. A
  // streak is as long as its light is far away. So a neighbour only counts if its
  // own streak comes this far: the neon at the foot of the rail stays there. Even
  // the shortest is a few pixels long, and the lengths are blurred with the colours.
  // One ray meets the top of the rail and the next one just misses it: that must
  // not draw teeth along it.
  this.pull=pass(`varying vec2 at;uniform sampler2D from;uniform vec2 along;uniform float part;
void main(){
 vec4 own=textureLod(from,at,0.),sum=own;
 if(own.a<0.){gl_FragColor=own;return;}
 float all=1.;
 // Step a pixel to the side in turns as well: that smooths upright edges.
 vec2 texel=1./vec2(textureSize(from,0)),aside=vec2(along.y,-along.x)*texel;
 for(int i=1;i<5;i++)for(int k=-1;k<2;k+=2){
  float far=max(own.a*part,5.*texel.y)*float(i)/4.5;
  vec4 t=textureLod(from,at+along*far*float(k)+aside*float((i&1)==0?k:-k),0.);
  float w=(1.-float(i)*.12)*step(0.,t.a)*clamp(1.5*max(t.a,5.*texel.y)/far-.5,0.,1.);
  sum+=t*w;all+=w;
 }
 gl_FragColor=sum/all;
}`,{from:{value:null},along:{value:new T.Vector2()},part:{value:1}});
 }
 fit(width,height){
  const w=width+1>>1,h=height+1>>1;
  this.half??=[0,1].map(()=>{
   const target=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false});
   target.texture.minFilter=target.texture.magFilter=T.NearestFilter;
   return target;
  });
  for(const target of this.half)target.setSize(w,h);
 }
 // `nearby` brings the distances at half size, `spill` a wide blur of the lamps:
 // in a sharp one the thin neon of the rails would draw lines across the road.
 // `up` is the world's in view space, `air` the colour of the haze.
 draw(main,nearby,spill,camera,up,air){
  const {look,pull,half,run}=this,{uniforms}=look;
  measure(uniforms,camera);
  uniforms.scene.value=main.texture;uniforms.depth.value=main.depthTexture;
  uniforms.nearby.value=nearby;uniforms.spill.value=spill;
  uniforms.px.value.set(1/main.width,1/main.height);
  uniforms.up.value.set(up.x,up.y,up.z);uniforms.air.value.set(air.x,air.y,air.z);
  run(look,half[0]);
  const {along,from,part}=pull.uniforms,long=Math.hypot(up.x,up.y)||1;
  along.value.set(up.x/long,up.y/long);
  part.value=1/9;from.value=half[0].texture;run(pull,half[1]);
  part.value=1;from.value=half[1].texture;run(pull,half[0]);
  return half[0].texture;
 }
 free(){
  for(const target of this.half||[])target.dispose();
  this.half=null;
 }
}
