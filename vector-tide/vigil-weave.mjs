// What falls on the woven shield, and what the shield does then.
//
// The Rust Choir throws its bell stones over the crest. Each lands on the weave, rings of
// light run through it from thread to thread, dust and sparks come down between the ribs,
// and the stone rolls off into the water. The shield itself is the one in doom-valley.mjs
// and stays as it is: this only lies close under it, and is dark until something hits.
//
// Seconds are those of the field (vigil-field.mjs), so every seek finds the same ring.
import * as T from './three.mjs';
import {Section,TAU} from './city-geometry.mjs';
import {point} from './moon-forms.mjs';
import {flareValue} from './tune.mjs';

const {abs,cos,max,min,sin,PI}=Math;
// The ribs of the shield: the first of them, how far apart, how many bays, and the arc.
const first=.527,bay=.006,lanes=6,threads=16;
const under=(course,q,j,deep=.55)=>{const a=j*PI/threads;return point(course.point(q),(23-deep)*cos(a),17+(14-deep)*sin(a))};
// When and where: lap, second, and on which thread (0 is over the right rail, 16 over the
// left). The last is the heaviest.
export const blows=[[.5304,-3.95,10.4,1],[.5366,-2.62,5.6,.9],[.5428,-1.3,11,1],[.5535,.3,8.8,1.5]];
const fly=1.7,roll=1.5,fall=9;
// Works out every stone's way: from the crest to the weave, and from there to the ground.
export function stones(stage,course){
 const p=new T.Vector3();
 return blows.map(([q,on,thread,size],i)=>{
  const hit=under(course,q,thread,-1.2-size),side=thread<8?1:-1,from=stage.flat(q+.007,-138);from.y+=74+9*i;
  const landing=[q+.0012,side*(33+2.5*i)];stage.ground.place(...landing,p);
  const land=p.clone();land.y+=.5*size;
  const throwing=(a,b,span)=>new T.Vector3((b.x-a.x)/span,(b.y-a.y)/span+.5*fall*span,(b.z-a.z)/span);
  return {q,on,thread,size,side,from,hit,land,landing,go:throwing(from,hit,fly),off:throwing(hit,land,roll)};
 });
}

// Where a stone is at second S, or null.
function at(stone,S,out){
 const s=S-stone.on;
 if(s<-fly||s>roll+5)return null;
 if(s>=roll)return out.copy(stone.land);
 const [a,v,u]=s<0?[stone.from,stone.go,s+fly]:[stone.hit,stone.off,s];
 return out.set(a.x+v.x*u,a.y+v.y*u-.5*fall*u*u,a.z+v.z*u);
}

export function weave(parent,course,list){
 const group=new T.Group();group.name='What hits the shield';group.userData.dynamic=true;parent.add(group);
 // The veil under the weave. Between two ribs it is as straight as the weave is.
 const position=[],where=[],index=[],deep=8,ribs=Array.from({length:lanes+1},(_,i)=>Array.from({length:threads+1},(_,j)=>under(course,first+bay*i,j)));
 for(let i=0;i<lanes;i++)for(let k=0;k<=deep;k++)for(let j=0;j<=threads;j++){
  const v=ribs[i][j].clone().lerp(ribs[i+1][j],k/deep);position.push(v.x,v.y,v.z);where.push(j,(i+k/deep)*bay*course.length);
  if(k<deep&&j<threads){const n=position.length/3-1;index.push(n,n+1,n+threads+1,n+1,n+threads+2,n+threads+1)}
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));geometry.setAttribute('at',new T.Float32BufferAttribute(where,2));geometry.setIndex(index);
 const uniforms={S:{value:0},burn:flareValue,blow:{value:list.map(({q,on,thread,size})=>new T.Vector4(thread,(q-first)*course.length,on,size))}};
 const mesh=new T.Mesh(geometry,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,premultipliedAlpha:true,
  vertexShader:`attribute vec2 at;varying vec2 v;varying float near;
void main(){v=at;vec4 mv=modelViewMatrix*vec4(position,1.);near=smoothstep(3.,16.,length(mv.xyz));gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform float S,burn;uniform vec4 blow[${list.length}];varying vec2 v;varying float near;
float dice(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
void main(){
 // Threads cross each other in lozenges. A lozenge lights up as a whole when the ring
 // gets to it, its rim first.
 vec2 m=vec2(v.x*4.05,v.y),g=vec2(m.x+m.y*.62,m.x-m.y*.62)/3.1,id=floor(g),f=fract(g)-.5;
 float thin=max(fwidth(g.x),fwidth(g.y)),rim=smoothstep(.5-.09-thin,.5,max(abs(f.x),abs(f.y)));
 vec2 mid=(id+.5)*3.1;mid=vec2(mid.x+mid.y,(mid.x-mid.y)/.62)*.5;
 vec3 c=vec3(0.);float light=0.;
 for(int i=0;i<${list.length};i++){
  vec4 b=blow[i];float s=S-b.z;
  if(s<=0.||s>2.4)continue;
  vec2 from=vec2(b.x*4.05,b.y);float d=distance(mid,from)+1.6*dice(id),r=34.*s*b.w/(1.+.35*s),wide=3.+5.*s;
  float ring=exp(-pow((d-r)/wide,2.))*(1.-smoothstep(.7,2.1,s)),heart=exp(-distance(m,from)*.16/b.w)*exp(-2.4*s),wake=step(d,r)*exp(-(r-d)*.09)*.3*(1.-smoothstep(.5,2.,s));
  float k=(ring*(.42+.9*rim)+wake*(.25+rim)+heart*1.3)*min(1.,s*14.)*b.w;
  c+=k*mix(mix(vec3(.36,1.,.82),vec3(.68,.5,1.),smoothstep(6.,46.,d)),vec3(1.,.93,.76),clamp(heart*1.6+ring*.25,0.,1.));light+=k;
 }
 gl_FragColor=vec4(c*burn*near*.8,min(.45,light*.3)*near);
 #include <colorspace_fragment>
}`}));
 mesh.name='Rings in the weave';mesh.userData.opticalOnly=true;mesh.raycast=()=>{};mesh.renderOrder=113;group.add(mesh);
 // The stones: iron, cast in one piece, with the heat of the forge still in their seams.
 const s=new Section(),n=7,ring=(r,y,o=0)=>Array.from({length:n},(_,i)=>[r*sin(-(i+o)*TAU/n),y,r*cos(-(i+o)*TAU/n)]),a=ring(.62,-.72),b=ring(1,-.1,.5),c=ring(.66,.66),tones=[0x4d3a3c,0x5e4544,0x3d2f36];
 for(let i=0;i<n;i++){
  const j=(i+1)%n;
  s.face(tones[i%3],a[i],b[i],a[j]);s.face(tones[(i+1)%3],a[j],b[i],b[j]);s.face(tones[(i+2)%3],b[i],c[j],b[j]);s.face(tones[i%3],b[i],c[i],c[j]);
  s.face(tones[1],[0,-1,0],a[i],a[j]);s.face(0x7a5a50,[0,1.02,0],c[j],c[i]);
 }
 for(let i=0;i<n;i+=3)s.beam(0xff8a3c,a[i],b[i],.13);
 const holder=new T.Group();s.lit.mesh(holder);
 const rock=new T.InstancedMesh(holder.children[0].geometry,new T.MeshLambertMaterial({vertexColors:true,emissive:0x2a0e06}),list.length),pose=new T.Object3D();
 rock.name='Bell stones';rock.userData.dynamic=true;rock.frustumCulled=false;rock.castShadow=true;group.add(rock);
 // What a stone leaves in the air behind it.
 const tails=ribbon(new T.InstancedBufferGeometry());
 const spread=(key,size,get)=>tails.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(list.flatMap(get)),size));
 spread('from',4,o=>[...o.from.toArray(),o.on-fly]);spread('go',4,o=>[...o.go.toArray(),o.size]);tails.instanceCount=list.length;
 const trail=new T.Mesh(tails,new T.ShaderMaterial({uniforms:{S:uniforms.S,burn:flareValue},transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,premultipliedAlpha:true,
  vertexShader:`attribute vec4 from,go;uniform float S;varying vec2 at;varying float k;
void main(){
 float s=S-from.w;at=position.xy;k=smoothstep(0.,.25,s);
 if(s<=0.||s>${(fly+.35).toFixed(2)}){gl_Position=vec4(2.,2.,2.,1.);return;}
 // Its head stays where the stone hits, and the rest catches up.
 float back=(.5-.5*position.y)*.5,u=min(s-back,${fly.toFixed(2)});
 vec3 p=from.xyz+go.xyz*u-vec3(0.,${(fall/2).toFixed(2)}*u*u,0.),way=go.xyz-vec3(0.,${fall.toFixed(2)}*u,0.);
 vec4 mv=viewMatrix*vec4(p,1.);vec2 side=(viewMatrix*vec4(way,0.)).xy;side=vec2(-side.y,side.x)/max(length(side),.01);
 mv.xy+=side*position.x*go.w*mix(.12,1.5,.5+.5*position.y);k*=1.-smoothstep(${fly.toFixed(2)},${(fly+.35).toFixed(2)},s);gl_Position=projectionMatrix*mv;
}`,
  fragmentShader:`uniform float burn;varying vec2 at;varying float k;
void main(){float y=.5+.5*at.y,f=max(0.,1.-abs(at.x)),a=f*f*y*y*k;vec3 c=mix(vec3(1.,.25,.06),vec3(1.,.8,.45),f*y*y);
 gl_FragColor=vec4(c*a*burn*1.3,a*.5);
 #include <colorspace_fragment>
}`}));
 trail.name='Behind the bell stones';trail.userData.opticalOnly=true;trail.raycast=()=>{};trail.frustumCulled=false;trail.renderOrder=112;group.add(trail);
 const p=new T.Vector3();
 group.visible=false;
 return {group,set(S){
  const live=S>list[0].on-fly&&S<list.at(-1).on+roll+5;
  group.visible=live;
  if(!live)return;
  uniforms.S.value=S;mesh.visible=list.some(o=>S>o.on&&S<o.on+2.4);trail.visible=list.some(o=>S>o.on-fly&&S<o.on+.35);
  for(const [i,o] of list.entries()){
   const seen=at(o,S,p),turn=min(S-o.on,roll);
   pose.position.copy(seen??o.land);pose.rotation.set(turn*3.4,i,turn*2.2);pose.scale.setScalar(seen?1.5*o.size:0);pose.updateMatrix();rock.setMatrixAt(i,pose.matrix);
  }
  rock.instanceMatrix.needsUpdate=true;
 }};
}
// A strip cut into eight across, so that the tail can follow the bend of the way.
function ribbon(geometry){
 const n=8,position=[],index=[];
 for(let i=0;i<=n;i++){position.push(-1,-1+2*i/n,0,1,-1+2*i/n,0);if(i<n){const a=i*2;index.push(a,a+1,a+2,a+1,a+3,a+2)}}
 geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));geometry.setIndex(index);
 return geometry;
}
