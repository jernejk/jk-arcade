// Weather and wreckage for the second and third laps. Three layers of plain
// scenery: grit in the air, smoke behind the battle ridges, and a stream of
// torn ground carried off to the new world. Everything is placed by distance,
// so a chapter jump, a pause or a replay always lands under the same sky.
import {AdditiveBlending,BufferGeometry,Color,DoubleSide,Float32BufferAttribute,Group,InstancedMesh,Mesh,
 MeshBasicMaterial,MeshLambertMaterial,Matrix4,Object3D,Points,ShaderMaterial,Vector3} from './three.mjs';
import {Section,TAU} from './city-geometry.mjs';
import {rand} from './tracks.mjs';
import {ramp} from './route-doom.mjs';
import {lap3Shot} from './doom-lap3.mjs';
import {shadeless} from './realm-kit.mjs';

const clamp=x=>Math.max(0,Math.min(1,x));
const span=(p,a,b,c,d)=>ramp(p,a,b)*(1-ramp(p,c,d));

// Entry, full, fading, gone, amount, climb in metres a second, two tints.
// The windows never overlap, so changing the climb cannot jolt the field.
const airs=[
 [1.335,1.372,1.858,1.886,.95,3.4,0xff8a3c,0xffd9a0],
 [1.930,1.960,2.070,2.120,.50,.9,0x5fe8aa,0xcfffe2],
 [2.125,2.165,2.290,2.345,.75,-1.7,0xff8468,0xf0c3c9],
 [2.346,2.372,2.550,2.620,.62,1.4,0x4fdc9c,0xbdf5d6],
 [2.655,2.700,2.925,2.950,.70,.8,0xffb067,0x8be8c6]
].map(([a,b,c,d,amount,climb,low,high])=>({a,b,c,d,amount,climb,low:new Color(low),high:new Color(high)}));

// One wrapped box of particles anchored to the world, not to the lens. The
// ship flies through it, which gives the empty stretches a sense of speed.
function grit(scene){
 const r=rand(2207),xyz=[],seeds=[];
 for(let i=0;i<760;i++){xyz.push(r(),r(),r());seeds.push(r(),r(),r(),.08+.27*r()**3)}
 const geometry=new BufferGeometry();
 geometry.setAttribute('position',new Float32BufferAttribute(xyz,3));
 geometry.setAttribute('seed',new Float32BufferAttribute(seeds,4));
 const uniforms={clock:{value:0},climb:{value:0},amount:{value:0},height:{value:800},
  low:{value:new Color()},high:{value:new Color()}};
 const field=new Points(geometry,new ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,blending:AdditiveBlending,
  vertexShader:`
   attribute vec4 seed;
   uniform float clock,climb,height;
   varying float tint,glow;
   void main(){
    vec3 box=vec3(150.,64.,150.);
    vec3 drift=vec3(2.6*sin(clock*.33+seed.x*41.),clock*climb*(.45+seed.y),2.6*cos(clock*.27+seed.z*37.));
    vec3 world=mod(position*box+drift-cameraPosition+.5*box,box)-.5*box+cameraPosition;
    vec4 mv=viewMatrix*vec4(world,1.);
    float d=length(mv.xyz);
    glow=smoothstep(2.5,11.,d)*(1.-smoothstep(42.,74.,d))*(.62+.38*sin(clock*(1.4+seed.y*2.6)+seed.x*60.));
    tint=seed.z;
    gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp(height*seed.w*projectionMatrix[1][1]/max(1.,-mv.z),1.,15.);
   }`,
  fragmentShader:`
   uniform vec3 low,high;uniform float amount;
   varying float tint,glow;
   void main(){
    float d=min(1.,2.*length(gl_PointCoord-.5));
    gl_FragColor=vec4(mix(low,high,tint),amount*glow*pow(1.-d,1.6));
    #include <colorspace_fragment>
   }`
 }));
 field.name='Grit in the air';field.frustumCulled=false;field.renderOrder=110;scene.add(field);
 let warm=false;
 return (t,p)=>{
  const air=airs.find(a=>p>=a.a&&p<a.d);
  uniforms.amount.value=air?air.amount*span(p,air.a,air.b,air.c,air.d):0;
  // Draw once at zero strength behind the title. No shader compiles mid-ride.
  field.visible=!warm||uniforms.amount.value>.004;warm=true;
  if(!air)return;
  uniforms.clock.value=t;uniforms.climb.value=air.climb;
  uniforms.low.value.copy(air.low);uniforms.high.value.copy(air.high);
  uniforms.height.value=typeof innerHeight==='number'?innerHeight:800;
 };
}

// Columns stand well outside the road with their feet behind the ridges.
// They turn about the vertical only, so they never swing as the lens tilts.
function smoke(scene,course,haze){
 const r=rand(911),position=[],corner=[],shape=[],index=[],rows=7;
 const stand=[[1.352,1],[1.371,-1],[1.402,1],[1.426,-1],[1.455,1],[1.487,-1],[1.512,1],[1.541,-1],
  [1.572,1],[1.603,-1],[1.634,1],[1.668,-1],[1.699,1],[1.733,-1],[1.771,1],[1.812,-1],[1.846,1],[1.874,-1]];
 for(const [q,side] of stand){
  const f=course.point(q,side*(128+120*r())),wide=44+38*r(),tall=150+110*r(),seed=r(),fire=r()>.35?1:.25;
  const first=position.length/3;
  for(let j=0;j<=rows;j++)for(const x of [-.5,.5]){
   position.push(f.p.x,f.p.y-14,f.p.z);corner.push(x,j/rows);shape.push(wide,tall,seed,fire);
  }
  for(let j=0;j<rows;j++){const n=first+j*2;index.push(n,n+1,n+2,n+2,n+1,n+3)}
 }
 const geometry=new BufferGeometry().setIndex(index);
 geometry.setAttribute('position',new Float32BufferAttribute(position,3));
 geometry.setAttribute('corner',new Float32BufferAttribute(corner,2));
 geometry.setAttribute('shape',new Float32BufferAttribute(shape,4));
 const uniforms={clock:{value:0},amount:{value:0},haze:{value:haze||new Color(0x3b2a40)}};
 const sheet=new Mesh(geometry,new ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,side:DoubleSide,
  vertexShader:`
   attribute vec2 corner;attribute vec4 shape;
   varying vec2 at;varying float seed,fire,far;
   void main(){
    vec2 to=normalize(cameraPosition.xz-position.xz);
    vec3 across=vec3(to.y,0.,-to.x);
    float lean=corner.y*corner.y*shape.y*.24;
    vec3 world=position+across*corner.x*shape.x*(.5+1.35*corner.y)+vec3(lean,corner.y*shape.y,lean*.4);
    vec4 mv=viewMatrix*vec4(world,1.);
    at=corner;seed=shape.z;fire=shape.w;far=1.-exp(-pow(length(mv.xyz)*.00185,2.));
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`
   uniform float clock,amount;uniform vec3 haze;
   varying vec2 at;varying float seed,fire,far;
   float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
   float noise(vec2 p){vec2 j=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(j),hash(j+vec2(1,0)),f.x),mix(hash(j+vec2(0,1)),hash(j+vec2(1)),f.x),f.y);}
   void main(){
    float n=noise(vec2(at.x*3.2+seed*17.,at.y*5.-clock*.11+seed*9.))+.5*noise(vec2(at.x*7.-seed*5.,at.y*12.-clock*.19));
    float body=1.-smoothstep(.10,.47,abs(at.x)+(n-.75)*.30);
    float column=smoothstep(0.,.05,at.y)*pow(max(0.,1.-at.y),.85);
    // Two slow, unrelated swells. The fires breathe, they never strobe.
    float swell=.78+.13*sin(clock*1.7+seed*40.)+.09*sin(clock*2.9+seed*23.);
    float heat=fire*exp(-at.y*3.6)*swell;
    vec3 tone=mix(vec3(.024,.014,.034),haze,min(.58,.04+far*.66));
    tone+=vec3(1.15,.34,.08)*heat*(1.-.45*far);
    gl_FragColor=vec4(tone,amount*body*column*(.92+.08*heat)*(1.-.28*far));
    #include <colorspace_fragment>
   }`
 }));
 sheet.name='Smoke behind the ridges';sheet.frustumCulled=false;sheet.renderOrder=108;scene.add(sheet);
 let warm=false;
 return (t,p)=>{
  uniforms.amount.value=span(p,1.329,1.362,1.862,1.888);
  sheet.visible=!warm||uniforms.amount.value>.004;warm=true;
  uniforms.clock.value=t;
 };
}

// Two cuts of ground, a metre across: a bare plate with a hot torn rim, and
// a keel of rock that took a cluster of plain towers with it.
function plate(){
 const s=new Section(),rim=(i,t=1,y=0)=>{
  const a=i*TAU/7,w=t*(1+.24*Math.sin(i*2.3));
  return [w*Math.cos(a),y+.07*Math.sin(i*3.1),w*.78*Math.sin(a)];
 };
 for(let i=0;i<7;i++){
  s.face([0x7d8f73,0x5d7d68,0x9a8a68],[0,.13,0],rim(i,.93,.05),rim(i+1,.93,.05));
  s.face(i%3?'#ff9a6c':'#ffd2a0',rim(i),rim(i+1),rim(i+1,.93,.05),rim(i,.93,.05));
  s.face([0x5a4453,0x4b3a4c,0x241d30],rim(i),rim(i+1),[.16,-.82-.1*(i%2),-.1]);
 }
 return s;
}
function outcrop(){
 const s=new Section(),rim=(i,t=1)=>[t*Math.cos(i*TAU/6)*(1+.15*(i%2)),0,t*.86*Math.sin(i*TAU/6)];
 for(let i=0;i<6;i++){
  s.face(0x5b5268,[0,0,0],rim(i),rim(i+1));
  s.face([0x5a4960,0x463a50,0x1f1a2b],rim(i),rim(i+1),[-.12,-1.15-.12*(i%2),.08]);
 }
 for(const [x,z,w,h] of [[-.34,.1,.30,.86],[.2,-.25,.34,1.24],[.42,.32,.25,.58],[-.08,.46,.22,.42]]){
  s.block(0x566079,x,h/2,z,w,h,w);
  s.face(0x7f6373,[x-w/2,h,z-w/2],[x+w/2,h,z-w/2],[x+w/2,h,z+w/2],[x-w/2,h,z+w/2]);
  s.face('#e7a673',[x-w*.3,h*.56,z+w/2+.012],[x+w*.12,h*.56,z+w/2+.012],[x+w*.12,h*.7,z+w/2+.012],[x-w*.3,h*.7,z+w/2+.012]);
 }
 return s;
}
// A streak of dust, not a spike. Its normals point straight out from the
// axis, so the shader can fade it wherever the surface turns away from the
// lens. That leaves a soft edge all round and nothing at all seen end on.
function wake(){
 const xyz=[],out=[],index=[],n=9;
 for(let i=0;i<=n;i++){
  const a=i*TAU/n,x=Math.cos(a),y=Math.sin(a);
  xyz.push(.5*x,.5*y,0,.03*x,.03*y,-1);out.push(x,y,0,x,y,0);
  if(i<n){const k=i*2;index.push(k,k+2,k+1,k+1,k+2,k+3)}
 }
 const geometry=new BufferGeometry().setIndex(index);
 geometry.setAttribute('position',new Float32BufferAttribute(xyz,3));
 geometry.setAttribute('normal',new Float32BufferAttribute(out,3));
 return geometry;
}

function place(out,{from,to,arch},u){
 const m=clamp(u)**1.35;
 out.copy(from).lerp(to,m);
 out.y+=arch*Math.sin(Math.PI*Math.min(1,m*1.05))-74*(1-ramp(u,0,.15));
 return out;
}

// The three landmark shots before the assembly: the broken Earths, the
// shield and the tower. Nothing may drift between the lens and its subject.
function sightlines(course){
 const views=[];
 for(const [a,b,room] of [[2.143,2.184,62],[2.281,2.319,34],[2.487,2.538,36]])for(let p=a;p<b;p+=.004){
  const shot=lap3Shot(course,p);
  if(!shot)continue;
  const t=shot.t*shot.t*(3-2*shot.t),eye=new Vector3(...shot.eye).lerp(new Vector3(...shot.end),t);
  const ray=new Vector3(...shot.look).sub(eye),reach=ray.length();
  views.push({p,eye,ray:ray.divideScalar(reach),reach,room,near:.12});
 }
 // The travelling lens looks up at the summit from the road. Nothing drifts
 // between it and the figure, or level with the figure's head.
 for(let p=2.346;p<2.404;p+=.004){
  const eye=course.point(p-.002,0,7).p,ray=course.point(2.396,43,50).p.sub(eye),reach=ray.length();
  views.push({p,eye,ray:ray.divideScalar(reach),reach,room:58,near:.55});
 }
 // The second pull, from his plinth up to the new world. Same flight path.
 const plinth=course.point(2.681,36,16).p,over=course.point(2.724,-26,62).p,him=new Vector3();
 for(let p=2.640;p<2.690;p+=.004){
  const flight=ramp(p,2.654,2.701);
  him.copy(plinth).lerp(over,flight).y+=49*Math.sin(Math.PI*flight);
  const eye=course.point(p-.004,0,7).p,ray=him.clone().sub(eye),reach=ray.length();
  views.push({p,eye,ray:ray.divideScalar(reach),reach,room:46,near:.5});
 }
 // He stays beside the new world while it closes, and hauls the green plate
 // up and over into its socket. The ground lands from the other sides, never
 // across either of them. Once the world is whole, nothing crosses that either.
 him.copy(over).y+=4;
 const base=course.point(2.724,0,0),whole=course.point(2.724,-65,60).p.addScaledVector(base.forward,15);
 for(let p=2.690;p<2.748;p+=.004){
  const shot=lap3Shot(course,p),t=shot.t*shot.t*(3-2*shot.t);
  const eye=new Vector3(...shot.eye).lerp(new Vector3(...shot.end),t),haul=clamp((p-2.694)/.024),subjects=[[him,15]];
  if(p<2.720)subjects.push([course.point(2.724,-108+31*haul,105+96*haul-120*haul*haul).p
   .addScaledVector(base.forward,-17-45*haul+50*haul*haul),17]);
  else subjects.push([whole,38]);
  for(const [subject,room] of subjects){
   const ray=subject.clone().sub(eye),reach=ray.length();
   views.push({p,eye,ray:ray.divideScalar(reach),reach,room,near:.12});
  }
 }
 const to=new Vector3();
 return (where,{launch,length,size})=>views.every(({p,eye,ray,reach,room,near})=>{
  if(p<=launch||p>=launch+length)return true;
  to.copy(where(p)).sub(eye);
  const along=to.dot(ray);
  if(along<-size||along>reach+room)return true;
  // The clear space is a cone: full width at the subject, a point at the lens.
  return Math.sqrt(Math.max(0,to.lengthSq()-along*along))>size*1.3+room*Math.max(near,along/reach);
 });
}

function stream(scene,course){
 const stone=new MeshLambertMaterial({vertexColors:true,side:DoubleSide}),lamp=new MeshBasicMaterial({vertexColors:true,side:DoubleSide});
 const tint={value:new Color()};
 const trail=new ShaderMaterial({
  uniforms:{tint},side:DoubleSide,transparent:true,depthWrite:false,blending:AdditiveBlending,
  vertexShader:`
   varying vec3 out_,eye;varying float along;
   void main(){
    mat4 place=modelMatrix*instanceMatrix;
    vec4 world=place*vec4(position,1.);
    out_=mat3(place)*normal;eye=cameraPosition-world.xyz;along=-position.z;
    gl_Position=projectionMatrix*viewMatrix*world;
   }`,
  fragmentShader:`
   uniform vec3 tint;varying vec3 out_,eye;varying float along;
   void main(){
    float d=length(eye),facing=abs(dot(normalize(out_),eye/d));
    // Fade into the haze by dimming. Mixing in the haze colour, as stock fog
    // does, would add it to the sky behind.
    float haze=exp(-pow(d*.0021,2.));
    gl_FragColor=vec4(tint,.34*pow(facing,2.2)*pow(max(0.,1.-along),1.5)*smoothstep(0.,.07,along)*haze);
    #include <colorspace_fragment>
   }`
 });
 const cut=(section,count,materials)=>{
  const holder=new Group();
  section.lit.mesh(holder,materials[0]);section.lights.mesh(holder,materials[1]??materials[0]);
  return holder.children.map(({geometry,material})=>{
   const mesh=new InstancedMesh(geometry,material,count);
   mesh.name='Ground on its way to the new world';mesh.frustumCulled=false;scene.add(mesh);
   return shadeless(mesh);
  });
 };
 const plates=56,crags=26,total=plates+crags,r=rand(6151);
 const kinds=[cut(plate(),plates,[stone,lamp]),cut(outcrop(),crags,[stone,lamp])];
 const wakes=new InstancedMesh(wake(),trail,total);
 wakes.name='Dust behind the ground';wakes.frustumCulled=false;wakes.renderOrder=109;scene.add(wakes);
 const core=course.point(2.724,-65,59).p,pieces=[],clear=sightlines(course);
 const at=new Vector3(),next=new Vector3();
 // The road bends ahead of the launch, so ground lifted beside it can come up
 // underneath it. Start such a piece further out.
 const deck=Array.from({length:150},(_,i)=>course.point(2.12+i*.0045).p);
 const throughRoad=piece=>{
  for(let u=.02;u<.6;u+=.02){
   const room=piece.size*1.3;
   place(at,piece,u);
   if(deck.some(p=>Math.abs(p.y-at.y)<room+10&&Math.hypot(p.x-at.x,p.z-at.z)<room+16))return true;
  }
  return false;
 };
 for(let i=0,tries=0;i<total;){
  // Leave the larger crags out until the copper fork has gone over.
  const crag=i>=plates,t=(i*.618034+tries*.137)%1,launch=crag?2.245+.351*t:2.128+.468*t,side=i%2?1:-1;
  const from=course.point(launch+.035+.055*r(),side*(84+125*r())).p;from.y+=8+46*r();
  const a=r()*TAU,ring=30+42*r();
  const piece={crag,launch,length:.155+.085*r(),from,
   to:new Vector3(ring*Math.cos(a),(r()-.4)*44,ring*Math.sin(a)).add(core),
   arch:44+66*r(),size:(crag?6.5:5)+(crag?9:11)*r()**1.6,spin:[r()*TAU,r()*TAU,(r()-.5)*46,(r()-.5)*30]};
  // Re-roll anything that would cross in front of a landmark's own shot.
  if(tries++<40&&!clear(p=>place(at,piece,(p-piece.launch)/piece.length),piece))continue;
  const beside=course.point(launch).p.sub(from).setY(0).normalize();
  for(let step=0;step<8&&throughRoad(piece);step++)from.addScaledVector(beside,-22);
  pieces.push(piece);i++;tries=0;
 }
 // Hivecourt brings down a stitcher here. Take away what would drift across that,
 // instead of rolling again, so that every other piece keeps its place.
 const tall=course.point(2.4635,-50,34).p,seen=new Vector3();
 const hides=piece=>{
  for(let p=2.402;p<2.456;p+=.003){
   const u=(p-piece.launch)/piece.length;if(u<=0||u>=1)continue;
   const eye=course.point(p-.0038,5,7.5).p,ray=seen.copy(tall).sub(eye),reach=ray.length();ray.divideScalar(reach);
   place(at,piece,u);at.sub(eye);
   const along=at.dot(ray);
   if(along>0&&along<reach+90&&at.addScaledVector(ray,-along).length()<piece.size+44*(.35+.65*along/reach))return true;
  }
  return false;
 };
 const afloat=pieces.filter(piece=>!hides(piece)),all=[...kinds.flat(),wakes],n=[0,0];
 const pose=new Object3D(),away=new Matrix4().makeTranslation(0,-900,0);
 const rose=new Color(0xff9c86),mint=new Color(0x6af0b6),amber=new Color(0xffc487);
 let warm=false;
 return p=>{
  const live=p>2.12&&p<2.80;
  if(!live&&warm){for(const mesh of all)mesh.visible=false;return}
  // Follow the sky. Mint added to the mauve that follows only makes grey.
  tint.value.copy(rose).lerp(mint,ramp(p,2.32,2.37)).lerp(amber,ramp(p,2.545,2.625));
  // Only what is on its way, one after the other: a piece without a size has no
  // front and no back, and the shader cannot light it.
  let dusty=n[0]=n[1]=0;
  if(live)for(const piece of afloat){
   const u=(p-piece.launch)/piece.length;
   if(u<=0||u>=1)continue;
   const size=piece.size*ramp(u,0,.08)*(1-.74*ramp(u,.84,1)),kind=piece.crag?1:0;
   if(size<.05)continue;
   place(at,piece,u);
   pose.position.copy(at);
   const [x,y,rx,ry]=piece.spin;
   pose.rotation.set(x*.16+rx*(p-piece.launch),y+ry*(p-piece.launch),.35*Math.sin(x));
   pose.scale.setScalar(size);pose.updateMatrix();
   for(const mesh of kinds[kind])mesh.setMatrixAt(n[kind],pose.matrix);
   n[kind]++;
   // A short wake shows which way the ground is being dragged.
   const pull=ramp(u,.12,.3)*(1-ramp(u,.86,.98));
   if(pull<.02)continue;
   pose.lookAt(place(next,piece,Math.min(1,u+.01)));
   pose.scale.set(size*.55,size*.55,size*3.7).multiplyScalar(pull);pose.updateMatrix();
   wakes.setMatrixAt(dusty++,pose.matrix);
  }
  for(const mesh of all){
   mesh.count=mesh===wakes?dusty:kinds[0].includes(mesh)?n[0]:n[1];
   // The first look comes long before the ground sets off, so that the renderer can
   // build what it needs: one of each, far out of sight.
   if(!warm&&!mesh.count){mesh.count=1;mesh.setMatrixAt(0,away)}
   mesh.visible=mesh.count>0;
   mesh.instanceMatrix.clearUpdateRanges();mesh.instanceMatrix.addUpdateRange(0,mesh.count*16);mesh.instanceMatrix.needsUpdate=true;
  }
  warm=true;
 };
}

export function weather({scene,course,sky}){
 const air=grit(scene),ridge=smoke(scene,course,sky?.haze?.value),ground=stream(scene,course);
 return (t,p)=>{air(t,p);ridge(t,p);ground(p)};
}
