// A Raspwheel drops edge first, brakes on its three offset vanes and
// swings the open hub towards a projector. The guard catches the return
// pulse in a sheet of light. Both ends are sampled from the same pose.
import * as T from './three.mjs';
import {Section,TAU} from './city-geometry.mjs';
import {bolts} from './bolts.mjs';
import {act,bone,pose,soft} from './war-field.mjs';
import {flareValue} from './tune.mjs';
import {noShadow} from './unmake.mjs';
import {rand} from './tracks.mjs';
import {under,walled} from './vigil-landing.mjs';

const {sin,cos,min,max,floor,atan2,hypot}=Math;
const soot=0x242436,iron=0x596175,rust=0xb64427,coal='#ff4b28',sun='#ffc57c',jade='#55efd4';

// Points towards +Z. The broken outer ring is as distinct edge on as
// from in front. A wreck keeps the same housing, with the furnace dark.
export function wheel(){
 const s=new Section();
 const p=(a,r,z)=>[r*cos(a),r*sin(a),z];
 for(let j=0;j<3;j++){
  const a=j*TAU/3;
  const fin=(r,z)=>[p(a,.63,z),p(a+.34,r,z-.35),p(a+1.52,r*.93,z-.9),p(a+1.05,1,z)];
  s.hull(j===0?rust:iron,fin(2.7,-.44),fin(2.5,.4));
  s.face(coal,p(a+.37,2.71,-.62),p(a+.37,2.55,.08),p(a+1.46,2.35,-.52),p(a+1.46,2.48,-1.1));
  s.face(soot,p(a+.45,2.32,.13),p(a+1.24,2.23,-.3),p(a+.78,.8,.43));
 }
 for(let i=0;i<6;i++){
  const a=i*TAU/6,b=(i+1)*TAU/6;
  s.face(soot,p(a,1.08,.5),p(b,1.08,.5),p(b,.76,-1.44),p(a,.76,-1.44));
  s.face(iron,p(a,1.08,.5),p(b,1.08,.5),p(b,.57,1.13),p(a,.57,1.13));
  s.face(sun,p(a,.57,1.13),p(b,.57,1.13),[0,0,1.26]);
  s.face(coal,p(a,.76,-1.44),p(b,.76,-1.44),[0,0,-1.72]);
 }
 return s;
}

// Small single-seat survey wings, banking low over the verge. The
// bronze outriggers turn back towards the cockpit under the wings.
export function swift(){
 const s=new Section();
 for(const d of [-1,1]){
  const wing=y=>[[d*.4,y,3.2],[d*5.5,y+.2,.75],[d*6.9,y+1.3,-2.8],[d*1.3,y,-1.2]];
  s.hull(0xeaac53,wing(0),wing(.31));
  s.beam(jade,[d*.48,.24,3.22],[d*5.51,.49,.78],.19);
  s.beam(0x1a5762,[d*6.9,1.34,-2.8],[d*2.2,-.38,-2.35],.72,.51);
  s.beam(soot,[d*2,-.32,-2.44],[d*1.22,.2,.4],.97,.71);
  s.beam(jade,[d*2,-.36,-2.52],[d*2.45,-.45,-4.5],.52,.26);
 }
 s.drum(0x1c5765,0,-.68,.55,1.55,.91,1.93,6);
 s.drum(0x385267,0,1.25,.55,.91,.44,.46,6);
 return s;
}

// One pair of buffers for the whole flight. The lit panels have their
// own intensity so the machines lose power independently of the sky.
function flight(parent,name,s,count){
 const group=new T.Group();
 s.lit.mesh(group,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
 s.lights.mesh(group,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
 const meshes=group.children.map(o=>{
  const m=new T.InstancedMesh(o.geometry,o.material,count);
  m.name=name;m.frustumCulled=false;m.userData.dynamic=true;
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.customDepthMaterial=noShadow;
  parent.add(m);return m;
 });
 const [hull,hot]=meshes,tone=new T.Color();
 hot.instanceMatrix=hull.instanceMatrix;
 hot.setColorAt(0,tone);hot.instanceColor.setUsage(T.DynamicDrawUsage);
 let n=0;
 return {
  begin(){n=0},
  put(at,power){at.updateMatrix();hull.setMatrixAt(n,at.matrix);hot.setColorAt(n++,tone.setScalar(power))},
  end(){hull.count=hot.count=n;hull.visible=hot.visible=n>0;if(n){hull.instanceMatrix.needsUpdate=hot.instanceColor.needsUpdate=true}}
 };
}

// The pane bows out at the middle. A pressure ring travels from the
// impact point to the bright lip. All panes share one draw.
function panes(parent,count){
 const g=new T.PlaneGeometry(1,1,10,2),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i);
  p.setXYZ(i,12*sin(2*x),12*y*(1-.84*x*x),10*(cos(2*x)-1));
 }
 const pressure=new T.InstancedBufferAttribute(new Float32Array(count),1).setUsage(T.DynamicDrawUsage);
 g.setAttribute('pressure',pressure);
 const material=new T.ShaderMaterial({uniforms:{burn:flareValue},side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,premultipliedAlpha:true,
  vertexShader:`attribute float pressure; varying vec2 place;varying float wave;
void main(){place=uv*2.-1.;wave=pressure;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float burn;varying vec2 place;varying float wave;
void main(){
 vec2 v=abs(place);float d=length(place),rim=max(v.x,v.y),line=1.-smoothstep(.015,.07,abs(rim-.95));
 float ripple=(1.-smoothstep(.02,.16,abs(d-wave*1.68)))*(1.-wave);
 float bead=step(.5,fract(place.x*6.))*smoothstep(.8,.88,v.y);
 float k=.16+.62*line+.48*ripple+.15*bead;
 gl_FragColor=vec4(mix(vec3(.02,.57,.52),vec3(.55,1.,.92),line)*burn*k,k*.72);
 #include <colorspace_fragment>
}`});
 const mesh=new T.InstancedMesh(g,material,count);
 mesh.name='Amberline · curved panes';mesh.frustumCulled=false;mesh.userData.dynamic=mesh.userData.opticalOnly=true;
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.customDepthMaterial=noShadow;mesh.renderOrder=110;
 parent.add(mesh);
 let n=0;
 return {begin(){n=0},put(at,w){at.updateMatrix();mesh.setMatrixAt(n,at.matrix);pressure.setX(n++,w)},
  end(){mesh.visible=n>0;mesh.count=n;if(n){pressure.needsUpdate=mesh.instanceMatrix.needsUpdate=true}}};
}

// Each patch of cover has a separate approach vector. The first three
// are between the two impact sites in the tall camera's view.
export const pockets=[
 [.609,-104,.619,-128],[.62,-67,.622,-104],[.628,-126,.635,-159],
 [.593,-99,.587,-127],[.578,-64,.590,-80],[.599,-148,.592,-180],
 [.623,-32,.631,-55],[.637,-46,.647,-57],[.646,-142,.65,-172],
 [.569,62,.576,82],[.588,48,.596,66],[.61,86,.628,103],
 [.62,32,.618,56],[.635,56,.646,77],[.653,33,.659,66]
];
export const wrecks=[[.605,-126],[.625,-84],[.633,-58],[.588,-108],[.575,44],[.611,59],[.642,36],[.662,-66]];

export function swarm(parent,stage){
 const foes=flight(parent,'Raspwheels',wheel(),pockets.length*3+wrecks.length),wings=flight(parent,'Sicklewing survey craft',swift(),4);
 const outward=bolts(parent,pockets.length,{core:'#c4ffeb',body:'#23efcc',edge:'#2189a5',name:'Projector fire'});
 const inward=bolts(parent,pockets.length,{core:'#ffce86',body:'#ff6320',edge:'#dd2714',name:'Raspwheel fire'});
 const walls=panes(parent,pockets.length),next=rand(86),at=new T.Object3D(),joint=new T.Matrix4(),hand=new T.Vector3(),to=new T.Vector3(),hit=new T.Vector3();
 const base=(q,x)=>{const v=new T.Vector3();stage.ground.place(q,x,v);return v};
 const pilots=stage.sentries.map((part,i)=>{
  const [q,x,a,b]=pockets[i],dest=base(a,b),foot=base(q,x);
  return {part,dest,foot,yaw:stage.bearing(a,b,q,x),on:-.8+i*.21,
   shot:{seed:i,width:1.45,sway:.018,power:1},retort:{seed:17+i,width:1.36,sway:.028,power:1}};
 });
 const down=wrecks.map(([q,x])=>({foot:base(q,x),turn:next()*TAU}));
 const patrol=[[-.4,.563,.623,-75,-125],[.1,.57,.619,-120,-100],[.7,.61,.572,60,44],[2.2,.652,.596,83,74]].map(([start,a,b,x,y],i)=>{
  const path=[];
  for(let j=0;j<=60;j++){
   const u=j/60,p=base(a+(b-a)*u,x+(y-x)*u+sin(u*TAU)*6);
   p.y+=i===1?18:12;path.push(p);
  }
  return {start,path};
 });
 const snap=stage.clock.at(.626);
 // Where wheel j of a flight hangs at second s. The first one is large.
 const hang=({dest,yaw,on},i,j,s)=>{
  const fall=1-soft((s-on-.46*j)/3.7),phase=i*2.3+j*6.5+s*.82,high=18+4*(i%4)+j*10;
  at.position.set(dest.x+sin(phase)*6+j*12*cos(yaw),dest.y+high+148*fall+4*cos(phase),dest.z+cos(phase)*5-j*12*sin(yaw));
  at.rotation.set(.48+.56*fall+.16*sin(phase),yaw+.15*cos(phase),phase*1.14,'YXZ');
  at.scale.setScalar(j?1.3:2.55);
 };
 // The light takes their power, and each drops onto the nearest free ground: not on a
 // person, a tower, a ship, an old platform or the road.
 const taken=[[.597,-38,31],[.602,-61,32],[.612,-31,24],...wrecks.map(([q,x])=>[q,x,12])].map(([q,x,r])=>[stage.flat(q,x),r]);
 for(const part of stage.scenes[0].parts){const {q,x}=part.locate(snap);taken.push([stage.flat(q,x),9])}
 const graves=pilots.map((a,i)=>[0,1,2].map(j=>{
  hang(a,i,j,snap);
  const {x,y,z}=at.position,late=.12+.45*next(),turn=next()*TAU;
  for(let k=0;k<160;k++){
   const r=2.3*Math.sqrt(k),u=x+r*sin(k*2.4+turn),v=z+r*cos(k*2.4+turn),[q,w]=stage.back(u,v,pockets[i][2]);
   if(Math.abs(w)<stage.ground.edge(q)+13||under(stage,q,w,9)||walled(stage,q,w,7)||taken.some(([o,far])=>hypot(o.x-u,o.z-v)<far))continue;
   const foot=base(q,w),drop=y-foot.y-.9;taken.push([foot,8]);
   return {foot,drop,late,span:Math.sqrt(drop/20)};
  }
  throw new Error('No free ground under Raspwheel '+i+'/'+j);
 }));
 const crash=({foot,drop,late,span},S)=>{
  const w=min(1,max(0,(S-snap-late)/span));
  at.position.x+=(foot.x-at.position.x)*w;at.position.z+=(foot.z-at.position.z)*w;at.position.y-=drop*w*w;
  at.rotation.x+=(1.36-at.rotation.x)*w;
 };
 return function update(S,t,p){
  foes.begin();wings.begin();outward.begin();inward.begin();walls.begin();
  // Hold one pose after the snap, including the bank of each survey wing.
  const s=min(S,snap),power=1-soft((S-snap)/.45);
  if(p>=.492&&p<.6725){
   for(let i=0;i<down.length;i++){
    const w=down[i];at.position.copy(w.foot);at.position.y+=.9;
    at.rotation.set(1.36,w.turn,.5,'YXZ');at.scale.setScalar(2.35);foes.put(at,.02);
   }
   for(let i=0;i<pilots.length;i++){
    const a=pilots[i],{part,foot}=a;
    for(let j=2;j>=0;j--){
     hang(a,i,j,s);
     if(S>snap)crash(graves[i][j],S);
     foes.put(at,power);
    }
    if(!t||s<a.on+2.1||S>=snap+.24||!act(part,s,s))continue;
    // Bone 13 is the projector hand. Start exactly at the split lens.
    const phase=(s-a.on-2.1)/3.17,u=phase-floor(phase),fade=soft((s-a.on-2.1)/.4)*(1-soft((S-snap)/.24));
    hand.set(0,.02,.32).applyMatrix4(joint.fromArray(bone(part,13))).multiplyScalar(part.scale).applyQuaternion(pose.quaternion).add(pose.position);
    to.copy(at.position);
    const width=soft(u/.14)*(1-soft((u-.49)/.19))*fade;
    hit.copy(hand).lerp(to,.17);hit.y=max(foot.y+6.6,hit.y);
    if(width>.01){
     at.position.copy(hit);at.rotation.set(-.38,atan2(to.x-hit.x,to.z-hit.z),0,'YXZ');at.scale.setScalar(width);
     walls.put(at,min(1,max(0,(u-.17)*2.5)));
    }
    a.retort.power=soft((u-.12)/.085)*(1-soft((u-.26)/.15))*fade;
    inward.put(to.x,to.y,to.z,hit.x,hit.y,hit.z,a.retort);
    a.shot.power=soft((u-.48)/.11)*(1-soft((u-.72)/.19))*fade;
    outward.put(hand.x,hand.y,hand.z,to.x,to.y,to.z,a.shot);
   }
   for(let i=0;i<patrol.length;i++){
    const {start,path}=patrol[i],u=min(59.999,max(0,(s-start)*4.8)),j=floor(u);
    at.position.lerpVectors(path[j],path[j+1],u-j);
    to.subVectors(path[j+1],path[j]);at.rotation.set(-atan2(to.y,hypot(to.x,to.z)),atan2(to.x,to.z),.35*sin(s*.86+i),'YXZ');
    at.scale.setScalar(1.32);wings.put(at,power);
   }
  }
  foes.end();wings.end();walls.end();outward.end(s);inward.end(s);
 };
}
