// Three plans, 2.415 to 2.471, and none of them works. Nobody attacks them; each is
// simply too small, and is answered before it is finished:
//
//   a dam of light across the gap      it goes out from both ends to the middle
//   a refuge under the hill            its gate comes down with people still outside
//   tugs on a chain, pulling a world   the chain comes back slack
//
// Dam and chain hang in front of the worlds and share one draw.
import * as T from './three.mjs';
import {Section} from './city-geometry.mjs';
import {quiet} from './realm-air.mjs';
import {paces} from './realm-folk.mjs';
import {beside,ease,mix,put,verge} from './realm-kit.mjs';
import {bodyAt} from './converge-sky.mjs';
import {flareValue} from './tune.mjs';

const {sin,cos,PI,abs,min,max}=Math;
export const planSpan=[2.4,2.487];
// How far from its middle the dam is alight, 0 to 1. It never gets all the way.
export const damAt=p=>.88*ease((p-2.416)/.0035)*(1-ease((p-2.4208)/.0032));
// Leave a beat of darkness, then shut while the upright view still holds the door.
export const gateAt=p=>ease((p-2.425)/.0045);
// The chain is taut, holds for a moment, and is only a chain again.
export const slackAt=p=>ease((p-2.4545)/.008);
const near=430,dark=0x18212c,steel=0x46586a;

function skyward(){
 const xyz=[],tone=[],role=[],index=[];
 return {
  // role: [0 dam | 1 chain, how far from the middle | along the chain, shines or not]
  add(draw,kind,along=null){
   const s=new Section();draw(s);
   for(const [glow,{positions,colors,indices}] of [[0,s.lit],[1,s.lights]]){
    const first=xyz.length/3;
    for(let i=0;i<positions.length;i+=3){xyz.push(positions[i],positions[i+1],positions[i+2]);tone.push(colors[i],colors[i+1],colors[i+2]);role.push(kind,along??abs(positions[i])/104,glow)}
    for(const i of indices)index.push(i+first);
   }
  },
  geometry(){const g=new T.BufferGeometry().setIndex(index);for(const [name,list] of [['position',xyz],['tone',tone],['role',role]])g.setAttribute(name,new T.Float32BufferAttribute(list,3));return g}};
}
// The hill with the refuge in it, and the gate that closes it.
const refuge={q:.4415,x:-41,y:-1.3};
function shelter(k,root,road){
 const s=new Section(),yaw=road.yaw(refuge.q);
 verge(s,road,[.4275,.4465],[-78,-22],{y:refuge.y,tones:[0x3c4550,0x353e49],kerb:0x596572,earth:0x343640,rock:0x23272f,deep:0x0d1118,down:22,step:12,ragged:4,seed:31});
 put(s,k,root,road.at(refuge.q,refuge.x,refuge.y),yaw,a=>{
  const rock=0x2b333d;
  // A mound with a mouth in it: two shoulders, a brow, and the hill behind.
  for(const d of [-1,1])a.hull([rock,0x353f4a,rock,0x222932],[[d>0?11:-32,-1,-34],[d>0?21:-11,-1,-34],[d>0?21:-11,-1,2],[d>0?11:-32,-1,2]],[[d>0?11:-19,20,-30],[d>0?16:-11,20,-30],[d>0?16:-11,20,-2],[d>0?11:-19,20,-2]]);
  a.hull([rock,0x353f4a,rock,0x222932],[[-20,17,-32],[17,17,-32],[17,17,-1],[-20,17,-1]],[[-9,28,-26],[9,28,-26],[9,28,-8],[-9,28,-8]]);
  for(const d of [-1,1]){a.block(steel,d*11.6,8.5,1.2,2.4,19,3.4);a.block(dark,d*11.6,19,1.4,3.6,2,4.4)}
  a.block(steel,0,18.4,1.2,25,2.6,3.6);
  // Rings that go back into the hill, each a little smaller and brighter.
  for(let i=0;i<4;i++){const z=-3-i*6,w=10.6-i*1.1,h=16.6-i*1.5,c=['#6e5a43','#8f7350','#b8925f','#e2b878'][i];for(const d of [-1,1])a.block(c,d*w,h/2,z,1,h,1.1);a.block(c,0,h,z,w*2+1,1,1.1)}
  a.block('#ffdca0',0,5.6,-24,13.4,11.2,.5);a.face(['#8a6c48','#8a6c48','#d9ae72','#d9ae72'],[-10,.1,.5],[10,.1,.5],[6.6,.1,-23],[-6.6,.1,-23]);
 });
 k.faces(root,s);
 const hinge=k.node(root,...road.at(refuge.q,refuge.x,refuge.y),'Gate of the refuge'),gate=new Section();
 hinge.rotation.y=yaw;hinge.userData.dynamic=true;
 // It rolls down from under the lintel.
 const leaf=k.node(hinge,0,17.6,0,'The gate itself');
 for(let i=0;i<8;i++)gate.block(i%2?0x3b4754:0x313b47,0,-1.1-i*2.2,-1.2,21,2.16,.9);
 for(let i=-4;i<=4;i++)gate.block(dark,i*2.4,-8.8,-.6,.5,17.6,.5);
 k.faces(leaf,gate);return leaf;
}

export function plans(kit,crew){
 const {k,layer,course}=kit,root=k.node(layer,0,0,0,'Three plans'),road=beside(course),shape=skyward();
 root.userData.dynamic=true;
 // The dam: masts on a shallow curve, and between them a net of light.
 const bow=x=>30*(1-(x/104)**2),high=x=>34+13*cos(x/104*PI/2);
 for(let i=0;i<=14;i++){const x=-104+i*208/14;shape.add(s=>{s.block(dark,x,0,bow(x),3.4,high(x)*2+6,3.4);s.block(steel,x,high(x)+4,bow(x),6,3,6);s.block(steel,x,-high(x)-4,bow(x),7,5,7)},0)}
 for(let i=0;i<14;i++){const a=-104+i*208/14,b=a+208/14;for(let j=0;j<=6;j++){const v=x=>mix(-high(x),high(x),j/6);shape.add(s=>{s.beam('#9fdcff',[a,v(a),bow(a)],[b,v(b),bow(b)],1.25);if(j<6){const w=x=>mix(-high(x),high(x),(j+1)/6);s.beam('#5fb4e6',(i+j)%2?[a,v(a),bow(a)]:[a,w(a),bow(a)],(i+j)%2?[b,w(b),bow(b)]:[b,v(b),bow(b)],.7)}},0,min(1,abs((a+b)/2)/104+.03))}}
 // The chain, and five tugs along it. Everything on it hangs from its own place.
 for(let i=0;i<46;i++)shape.add(s=>i%2?s.block(0x93a4b0,0,0,0,1,2.6,4.4):s.block(0x6c7d8a,0,0,0,2.6,1,4.4),1,(i+.5)/46);
 for(let i=0;i<5;i++)shape.add(s=>{
  // Blunt little boats with an engine on each side. The lamps are all one sees far off.
  s.hull(dark,[[-3,-2.6,-8],[3,-2.6,-8],[2,-2.6,8],[-2,-2.6,8]],[[-5,2.6,-9],[5,2.6,-9],[1.8,3,12],[-1.8,3,12]]);s.block(steel,0,5,-1,6,5,6);s.block('#ffd08a',0,5.4,2.2,5,1.7,.6);
  for(const d of [-1,1]){s.drum(steel,d*7,-2.2,-3,2.8,2.8,4.6,7);s.block('#ff9a52',d*7,0,1.2,3.4,3.4,2.4);s.beam(steel,[d*4,0,-3],[d*7,0,-3],1.4)}
 },1,.44+i*.135);
 const uniforms={dam:{value:0},slack:{value:0},fall:{value:0},come:{value:0},frame:{value:new T.Matrix4()},from:{value:new T.Vector3()},to:{value:new T.Vector3()},haze:{value:new T.Color(0x433a59)},flare:flareValue};
 const mesh=quiet(new T.Mesh(shape.geometry(),new T.ShaderMaterial({side:T.DoubleSide,uniforms,vertexShader:`
  attribute vec3 tone,role;uniform float dam,slack,fall,come;uniform mat4 frame;uniform vec3 from,to;varying vec4 vTone;varying float vGone;
  vec3 line(float u){
   vec3 p=mix(from,to,u);float loose=slack*slack*(3.-2.*slack);
   // Pulled, it is straight. Then the far end comes back and the middle drops.
   return p-vec3(0.,1.,0.)*(4.*u*(1.-u)*mix(3.,44.,loose)+u*loose*24.)+(from-to)*u*loose*.2;
  }
  void main(){
   vec4 at;float light=role.z;vGone=0.;
   if(role.x<.5){
    // When the last of it is out the masts go too, the outer ones first.
    float down=clamp(fall*1.7-.7*(1.-abs(position.x)/110.),0.,1.);
    at=frame*vec4(position-vec3(0.,260.*down*down,0.),1.);if(role.z>.5){light=1.-smoothstep(dam-.05,dam,role.y);vGone=1.-light;}}
   else{
    vec3 p=line(role.y),z=normalize(line(role.y+.01)-p),x=normalize(cross(vec3(0.,1.,0.),z)),y=cross(z,x);
    at=vec4(p+x*position.x+y*position.y+z*position.z,1.);light*=1.-.92*slack;
   }
   vTone=vec4(tone*(role.z>.5?light*1.25:.75+.35*normalize(position+vec3(0.,.01,0.)).y),role.z);gl_Position=projectionMatrix*viewMatrix*at;
   if(role.x>.5&&come<=0.)gl_Position=vec4(2.,2.,2.,1.);
  }`,fragmentShader:`
  uniform vec3 haze;uniform float flare;varying vec4 vTone;varying float vGone;
  void main(){
   if(vGone>.96)discard;
   gl_FragColor=vec4(mix(vTone.rgb*mix(1.,flare,vTone.a),haze,.14),1.);
   #include <colorspace_fragment>
  }`})));
 mesh.material.name='Dam and chain';mesh.name='A dam of light, and tugs on a chain';root.add(mesh);
 const leaf=shelter(k,root,road);
 // Six are still on their way to the gate. They see it come down and stop.
 crew.when(...planSpan);
 for(const [i,[q,x]] of [[.4312,-30],[.4322,-36],[.4331,-32.5],[.4343,-40],[.4352,-31.5],[.4366,-37]].entries()){
  const from=new T.Vector3(...road.at(q,x,refuge.y)),to=new T.Vector3(...road.at(min(q+.0046,.4392+.0002*i),mix(x,refuge.x,.55),refuge.y)),long=from.distanceTo(to),yaw=Math.atan2(to.x-from.x,to.z-from.z);
  crew.stand(root,[0,0,0],0,(t,p,act,one)=>{
   const u=1-(1-min(1,max(0,(p-2.4)/.0295)))**1.6;
   act.at.position.copy(from).lerp(to,u);act.at.rotation.y=yaw;
   act.do('walk',paces('walk',u*long,one.tall),'watch',one.phase+t/6.4,ease((p-2.4265)/.003));
  },{wear:i%2?[7]:[],first:true});
 }
 const a=[0,0,0,0],b=[0,0,0,0],eye=new T.Vector3(),v=new T.Vector3(),size=new T.Vector3(1,1,1),turn=new T.Quaternion(),look=new T.Matrix4(),up=new T.Vector3(0,1,0),warm=new T.Color(0xffc98a),mouth=road.at(refuge.q,refuge.x,refuge.y+6,3);
 const toward=(out,bearing,high,far)=>out.set(-sin(bearing)*cos(high),sin(high),-cos(bearing)*cos(high)).multiplyScalar(far).add(eye);
 return {root,update(t,p,haze){
  root.visible=p>=planSpan[0]&&p<planSpan[1];if(!root.visible)return;
  const {x,y,z}=road.frame(p);eye.set(x,y+8,z);
  mesh.visible=p>=2.4156;
  if(mesh.visible){
   bodyAt(1,p,a);bodyAt(2,p,b);
   // With less motion each of these cuts once, from one settled moment to the next.
   const cut=t===0;
   size.x=size.y=cut?1:ease((p-2.4156)/.0018);
   toward(v,(a[0]+b[0])/2,.27,near);look.lookAt(eye,v,up);turn.setFromRotationMatrix(look);uniforms.frame.value.compose(v,turn,size);
   uniforms.dam.value=cut?(p>=2.4178&&p<2.4224?.88:0):damAt(p);
   uniforms.fall.value=cut?+(p>=2.425):max(0,min(1,(p-2.424)/.005));
   uniforms.slack.value=cut?+(p>=2.4585):slackAt(p);
   // Once the gate is shut they come out from behind Cinderreach, down over the road and
   // towards us, until the chain is as long as it gets.
   const come=cut?+(p>=2.4425):ease((p-2.4365)/.012);uniforms.come.value=come;
   toward(uniforms.from.value,a[0]-.1,a[1]-.215,445);toward(uniforms.to.value,a[0]+.31,.225,235);
   uniforms.to.value.lerpVectors(uniforms.from.value,uniforms.to.value,.04+.96*come);
   if(haze)uniforms.haze.value.copy(haze);
  }
  const shut=t===0?+(p>=2.42725):gateAt(p);leaf.scale.y=.05+.95*shut;
  kit.glow.put(mouth[0],mouth[1]-5*shut,mouth[2],17,warm,1.1*(1-shut));
 }};
}
