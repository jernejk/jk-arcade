import {BufferGeometry,Float32BufferAttribute,Mesh,PlaneGeometry,Points,ShaderMaterial} from './three.mjs';
import {Section} from './city-geometry.mjs';
import {rand} from './tracks.mjs';
import {ramp} from './route-doom.mjs';
import {strips} from './doom-drive.mjs';

// Each stripe bends with the deck. Its outside ends correspond to the
// edge of the live pad. One to four arrowheads survive greyscale.
const colors=['#6cffe6','#ffc55a','#e6a1ff','#fff0a9'];
function markers(k,{scene,course}){
 const displays=[];
 for(const {at,grade} of strips){
  const s=new Section(),hue=colors[grade-1];
  const pt=(x,z,y=.11)=>course.at(at*course.length+z,x,y).p.toArray();
  for(const d of [-1,1]){
   for(let i=0;i<grade;i++){
    const z=-grade*2.2+4.4*i;
    const mark=(c,a,b,y)=>s.face(c,pt(0,z+a,y),pt(d*7.5,z+a-3.6,y),pt(d*7.5,z+b-3.6,y),pt(0,z+b,y));
    mark('#181731',-.42,3.22,.071);
    mark(hue,0,2.49,.145);
    mark('#fff8da',1.94,2.49,.18);
   }
   const x=d*7.92;
   for(let j=0;j<=grade;j++){
    const z=-grade*2-1.5+j*3.75;
    s.face(hue,pt(x,z),pt(x+d*.92,z+1.33),pt(x,z+2.67),pt(x-d*.32,z+1.33));
   }
  }
  const band=k.actor(scene,'Cruise strip '+grade,0,0,0,s);
  const mesh=band.children[0];mesh.material=mesh.material.clone();
  displays.push({at,band,glow:mesh.material.color});
 }
 return p=>{
  for(const {at,band,glow} of displays){
   band.visible=p>at-.067&&p<at+.014;
   if(band.visible)glow.setScalar(ramp(p,at-.067,at-.05)*(at===.754?ramp(p,.744,.751):1));
  }
 };
}

// A field of particles fixed to the rock, not to the eye. Each fall sheds
// grit from above, then a slower veil of powder that settles into the road.
function dust({group,course}){
 const r=rand(411),points=[],seeds=[],heights=[];
 for(let i=0;i<2140;i++){
  const spark=i>=2112,cloud=i%7===1;
  const p=spark?.748+.013*r():.695+.052*r();
  const x=(r()-.5)*(spark?12:37);
  const y=spark?4+r()*9:2+18*r();
  points.push(...course.point(p,x,y).p.toArray());
  heights.push(y);seeds.push(r(),p,spark?2:cloud?1:0,r()*(spark?1.48:cloud?7:.21)+(spark?1.16:cloud?3:.071));
 }
 // Last three points are the faint core of the distant slit of light.
 for(const size of [17,6,1.32]){
  points.push(...course.point(.761,0,10.6).p.toArray());
  heights.push(10.6);seeds.push(.4,.761,3,size);
 }
 const geometry=new BufferGeometry();
 geometry.setAttribute('position',new Float32BufferAttribute(points,3));
 geometry.setAttribute('height',new Float32BufferAttribute(heights,1));
 geometry.setAttribute('seed',new Float32BufferAttribute(seeds,4));
 const uniforms={place:{value:0},clock:{value:0},resolution:{value:390},motion:{value:1}};
 const field=new Points(geometry,new ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,
  vertexShader:`
   attribute vec4 seed;
   attribute float height;
   uniform float place,clock,resolution,motion;
   varying vec4 type;
   varying float floorDistance;
   void main(){
    float spark=step(1.5,seed.z),cloud=step(.5,seed.z)-spark;
    float t=clock*(.6+seed.x*.9),wake=smoothstep(seed.y-.017,seed.y-.001,place);
    float settle=smoothstep(.718,.746,place);
    vec3 pos=position;
    pos.x+=motion*(sin(t+seed.x*73.)+2.3*wake)*(1.-spark);
    pos.z+=motion*1.7*sin(t*.86+seed.x*133.);
    pos.y+=motion*.74*cos(t*1.3+seed.x*65.)-(1.-spark)*(wake*(3.+seed.x*6.)+settle*9.);
    floorDistance=(height+pos.y-position.y)/seed.w;
    vec4 mv=modelViewMatrix*vec4(pos,1.);
    gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp(resolution*seed.w*projectionMatrix[1][1]/max(1.,-2.*mv.z),1.,168.);
    float dist=-mv.z;
    float mist=smoothstep(.686,.701,place)*(1.-smoothstep(.719,.742,place));
    float stars=smoothstep(.738,.746,place)*(1.-smoothstep(.747,.753,place));
    float fade=smoothstep(1.6,9.,dist)*(1.-smoothstep(43.,114.,dist));
    float a=mix(mist*(.46+.44*seed.x),stars*(.85+motion*.15*sin(t*2.)),spark);
    float source=step(2.5,seed.z);
    type=vec4(cloud,spark,a*mix(fade,.44,source),source);
   }`,
  fragmentShader:`
   varying vec4 type;
   varying float floorDistance;
   void main(){
    vec2 q=abs(2.*gl_PointCoord-1.);
    float d=length(q);
    float ray=max(0.,1.-(min(q.x,q.y)*6.+max(q.x,q.y)));
    float alpha=mix(1.-smoothstep(.14,.97,d),.16*max(0.,1.-d*d),type.x);
    alpha=mix(alpha,ray+1.-smoothstep(.05,.31,d)+.25*(1.-smoothstep(.1,1.,d)),type.y);
    if(type.w>.5)alpha=pow(max(0.,1.-d),2.);
    alpha*=smoothstep(.05,.46,floorDistance+.5-gl_PointCoord.y);
    vec3 col=mix(vec3(.91,.64,.49),vec3(.67,.47,.48),type.x);
    gl_FragColor=vec4(mix(col,vec3(1.,.91,.61),type.y),type.z*alpha);
   }`
 }));
 field.name='Settling mine dust';field.renderOrder=4;
 group.add(field);
 return (t,p)=>{
  field.visible=p>.686&&p<.758;
  if(!field.visible)return;
  uniforms.place.value=p;uniforms.clock.value=t;
  uniforms.resolution.value=typeof innerHeight==='number'?innerHeight:390;
  uniforms.motion.value=t?1:0;
 };
}

// Only the peripheral glass receives the streaks. No scene copy, blur
// pass or HUD distortion. The ship and doors stay at native resolution.
function peripheral(scene){
 const uniforms={strength:{value:0},grade:{value:0},time:{value:0},still:{value:0}};
 const layer=new Mesh(new PlaneGeometry(2,2),new ShaderMaterial({
  uniforms,transparent:true,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 screen;
   void main(){screen=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`
   varying vec2 screen;
   uniform float strength,grade,time,still;
   void main(){
    float edge=abs(screen.x);
    if(edge<.64)discard;
    float radius=length(screen);
    float lane=floor(atan(screen.y,screen.x)*71.);
    float offset=fract(sin(lane*43.13)*1726.2);
    float trail=fract(radius*1.65-time*(1.+grade*.37)+offset);
    float rays=step(.68,offset)*smoothstep(.26,.93,trail)*(1.-smoothstep(.93,1.,trail));
    vec3 tint=grade<1.5?vec3(.36,.96,.94):grade<2.5?vec3(1.,.71,.32):grade<3.5?vec3(.83,.58,1.):vec3(1.,.87,.57);
    float shade=(1.-still)*.22*(1.-smoothstep(.01,.16,abs(edge-.69-.25*strength)));
    float a=smoothstep(.64,1.,edge)*strength;
    float light=.065+.048*grade+rays*(1.-still)*.19*grade;
    gl_FragColor=vec4(mix(vec3(.026,.018,.083),tint,light/(shade+light)),min(.55,a*(light+shade)));
   }`
 }));
 layer.name='Speed at the edges';layer.frustumCulled=false;layer.renderOrder=120;scene.add(layer);
 // Submit this program once at zero opacity behind the invitation.
 // The first live strip should never have to compile a new shader.
 let ready=false;
 return (t,ride)=>{
  const power=ride?.power||0;
  layer.visible=!ready||power>0;
  if(!layer.visible)return;
  ready=true;
  uniforms.grade.value=ride?.grade||0;uniforms.time.value=t;
  uniforms.strength.value=power*(t?1:.42);
  uniforms.still.value=t?0:1;
 };
}
export function effects(k,context){
 const powder=dust(context);
 if(!context.scene)return powder;
 const pads=markers(k,context),speed=peripheral(context.scene);
 return (t,p,ride)=>{powder(t,p);pads(p);speed(t,ride)};
}
