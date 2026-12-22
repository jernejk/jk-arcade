import * as T from './three.mjs';
import { pilots, makeShip } from './ships.mjs';
import { wrap,rand } from './tracks.mjs';
import { backdrop, road, batch, texture, dispose } from './world.mjs';
import { sunbeams } from './myth-sky.mjs';
import { clamp } from './race.mjs';
import { resolution } from './power.mjs';
import { water } from './water.mjs';
import { cities, isCity } from './cities.mjs';
import { clock } from './clock.mjs';
import { hitchhiker } from './hitchhiker.mjs';
import { future } from './future.mjs';
import { wild } from './wild.mjs';
import { createFX } from './fx.mjs';
import { arches } from './relay-arches.mjs';
import { buildFestival } from './festival-shows.mjs';
import { landmarkCamera, pilotCamera } from './tour-camera.mjs';

const V=T.Vector3, PI=Math.PI;
function decal(geometry,map,opacity=1,blend=T.NormalBlending){
 const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({map,transparent:true,opacity,depthWrite:false,blending:blend,side:T.DoubleSide}));
 mesh.material.forceSinglePass=true;
 return mesh;
}
function radial(tint){
 return texture(128,128,p=>{
  const f=p.createRadialGradient(64,64,1,64,64,63);
  f.addColorStop(0,tint);f.addColorStop(.56,tint+'91');f.addColorStop(1,tint+'00');
  p.fillStyle=f;p.fillRect(0,0,128,128);
 });
}

function dressing(root,race){
 const marked=new T.Group();root.add(marked);
 const padTex=texture(256,512,p=>{
  p.fillStyle='#28f8df8a';p.fillRect(0,0,256,512);
  p.strokeStyle='#b8fff6';p.lineWidth=8;p.strokeRect(0,0,256,512);
  p.strokeStyle='#ffffff';p.lineWidth=25;
  for(let i=0;i<4;i++){const y=5+125*i;p.beginPath();p.moveTo(18,y+96);p.lineTo(128,y+24);p.lineTo(238,y+96);p.stroke()}
 });
 const itemTex=texture(256,256,p=>{
  p.fillStyle='#2f215d';p.fillRect(0,0,256,256);p.strokeStyle='#ffd767';p.lineWidth=21;p.strokeRect(8,8,240,240);
  p.fillStyle='#fff8bc';p.font='italic 900 208px "Exo 2", sans-serif';p.textAlign='center';p.fillText('?',125,196);
 });
 const gem=new T.OctahedronGeometry(1), cube=new T.BoxGeometry(1.85,1.85,1.85);
 const yellow=new T.MeshBasicMaterial({map:itemTex});
 const lime=new T.MeshLambertMaterial({color:'#85fff2',emissive:'#25d3cc'});
 const glow=radial('#fff4bd'), green=radial('#00ffe4');
 const list=[];
 for(const [i,g] of race.layout.entries()){
  if(race.format==='tour')continue;
  const f=race.course.at(g.s,g.x,.115);
  const n=new T.Group();n.position.copy(f.p);n.quaternion.copy(f.q);marked.add(n);
  if(g.type==='pad'){
   const pad=decal(new T.PlaneGeometry(5.1,11.5,1,6),padTex);
   const pos=pad.geometry.attributes.position,inv=f.q.clone().invert();
   for(let j=0;j<pos.count;j++){
    const v=race.course.at(g.s+pos.getY(j),g.x+pos.getX(j),.24).p.sub(f.p).applyQuaternion(inv);
    pos.setXYZ(j,v.x,v.y,v.z);
   }
   n.add(pad);
   list.push({g,i,n});continue;
  }
  const prize=g.type==='box', m=new T.Mesh(prize?cube:gem,prize?yellow:lime);
  m.position.y=1.9;m.rotation.z=prize?.16:0;n.add(m);
  const lamp=decal(new T.PlaneGeometry(5,5),prize?glow:green,.72,T.AdditiveBlending);
  lamp.rotation.x=-PI*.5;lamp.position.y=.03;n.add(lamp);
  list.push({g,i,n,m});
 }
 return (t,s)=>{
  if(race.done){marked.visible=false;return}
  for(const {g,i,n,m} of list){
   const d=wrap(g.s-s+35,race.course.length)-35;
   n.visible=d<420&&(!m||race.me.collected.get(i)!==Math.round((s-g.s)/race.course.length));
   if(n.visible&&m){m.rotation.y=t*1.6;m.position.y=1.95+.17*Math.sin(t*3+i)}
  }
 };
}

// Clip the same triangles as the road to the footprint of each ship.
// Sampling only the centreline lets a flat decal cut through a bank or crest.
// One reusable strip supports both shadow and light, even across the lap seam.
function contactPatch(group,{deck,count,step}){
 const strips=7; // centre strip plus three on either side on the inside of a bend
 const geometry=new T.PlaneGeometry(1,1,1,2*strips);
 const {position,uv}=geometry.attributes;
 position.setUsage(T.DynamicDrawUsage);uv.setUsage(T.DynamicDrawUsage);
 geometry.boundingSphere=new T.Sphere(new V(),5);
 const inv=new T.Quaternion(),left=new V(),right=new V(),p=new V();
 let n;
 function edge(){
  for(let i=0;i<2;i++){
   const x=i?2.7:-2.7;
   p.lerpVectors(left,right,clamp((x-left.x)/(right.x-left.x)));
   position.setXYZ(n,p.x,p.y+.075,p.z); // above the painted start line
   uv.setXY(n++,.5+p.x/5.4,.5-p.z/6.4);
  }
 }
 function ground(s){
  inv.copy(group.quaternion).invert();
  const first=Math.floor(s/step)-Math.floor(strips/2);
  n=0;
  for(let i=first;i<=first+strips;i++){
   const j=2*wrap(i,count);
   left.fromBufferAttribute(deck,j).sub(group.position).applyQuaternion(inv);
   if(i!==first)edge(); // diagonal from previous right vertex to current left
   right.fromBufferAttribute(deck,j+1).sub(group.position).applyQuaternion(inv);
   edge();
  }
  position.needsUpdate=uv.needsUpdate=true;
 }
 return {geometry,ground};
}

function vehicle(color,id,roadSurface){
 const group=new T.Group(), body=makeShip(id);
 group.add(body);
 const {geometry,ground}=contactPatch(group,roadSurface);
 const shade=decal(geometry,radial('#000116'),.82);
 const glow=decal(geometry,radial(color),.43,T.AdditiveBlending);
 for(const mesh of [shade,glow]){
  // UVs outside the disc sample its transparent border, even at a distance.
  mesh.material.map.generateMipmaps=false;
  mesh.material.map.minFilter=T.LinearFilter;
  group.add(mesh);
 }
 const veil=new T.Mesh(new T.IcosahedronGeometry(2.45,1),new T.MeshBasicMaterial({color:0x62fff9,transparent:true,wireframe:true,opacity:.27,depthWrite:false,blending:T.AdditiveBlending}));
 veil.position.y=1.5;veil.visible=false;group.add(veil);
 const ring=new T.Mesh(new T.TorusGeometry(1,.023,6,46),new T.MeshBasicMaterial({color:0xff85d4,transparent:true}));
 ring.position.y=1.27;ring.rotation.x=PI*.5;ring.visible=false;group.add(ring);
 return {group,body,shade,glow,veil,ring,ground};
}

function animate(obj,t,v,boost,steer,height){
 obj.body.position.y=height;
 obj.body.userData.update(t,v,boost,steer);
 obj.glow.material.opacity=.35+.2*boost;
}

// Three still recomposes invisible objects during its whole-scene update.
// Cull the transform walk at a story actor's hidden root, just as the
// renderer culls its draws. Showing the same actor again updates the whole
// branch, and explicit queries (getWorldPosition, etc.) are unaffected.
export function skipHiddenStoryTransforms(group){
 group.traverse(o=>{
  if(!o.userData.dynamic||!o.children.length)return;
  const update=o.updateMatrixWorld;
  o.updateMatrixWorld=function(force){
   if(this.visible)return update.call(this,force);
  };
 });
}

// A ready shader still waits for its first draw to build the pipeline and send
// the geometry. Behind the title card, draw every part of the story once into
// a corner that the card's own picture then covers, and put every flag back.
// The budget is in milliseconds a frame; with none left, draw a single part.
// Returns true while there is more to do.
function rehearsal(renderer,scene,parts){
 let ready=false,next=0;
 function once(part,camera){
  const hidden=[],culled=[],unmeasured=[];
  part.traverse(o=>{
   if(!o.visible){o.visible=true;hidden.push(o)}
   if(o.frustumCulled){o.frustumCulled=false;culled.push(o)}
   for(const shape of [o,o.geometry])if(shape?.boundingSphere===null)unmeasured.push(shape);
  });
  renderer.setScissor(0,0,2,2);renderer.setScissorTest(true);
  renderer.render(scene,camera);
  renderer.setScissorTest(false);
  for(const o of hidden)o.visible=false;
  for(const o of culled)o.frustumCulled=true;
  for(const shape of unmeasured)shape.boundingSphere=null;
 }
 return (camera,budget)=>{
  if(next>=parts.length)return false;
  if(ready||=renderer.info.programs.every(program=>program.isReady())){
   const until=performance.now()+budget;
   do once(parts[next++],camera);while(next<parts.length&&performance.now()<until);
  }
  return true;
 };
}

export class Visuals {
 constructor(canvas){
  const gpu=new T.WebGLRenderer({canvas,powerPreference:'high-performance',alpha:false,antialias:true,stencil:false});
  this.renderer=gpu;this.cam=new T.PerspectiveCamera(60,1,1,1100);
  this.canvas=canvas;this.pixel=1;this.quality='auto';this.slow=0;
  this.clock=0;this.resize();
 }
 resize(quality=this.quality){
  const w=this.canvas.clientWidth||innerWidth,h=this.canvas.clientHeight||innerHeight,c=this.cam;
  const seam=getComputedStyle(this.canvas).getPropertyValue('--seam').trim();
  const scale=resolution(w,h,devicePixelRatio,quality,this.pixel);
  const resize=w!==this.w||h!==this.h||this.scale!==scale;
  if(!resize&&this.seam===seam&&this.quality===quality)return false;
  this.seam=seam;this.quality=quality;this.scale=scale;
  this.w=w;this.h=h;c.aspect=w/h;
  // Window and visualViewport often report the same fold. Assigning the
  // canvas dimensions again clears the image, even if the size is unchanged.
  if(resize)this.renderer.setDrawingBufferSize(w,h,scale);
  c.clearViewOffset();c.updateProjectionMatrix();
  return true;
 }
 resetBudget(){
  this.slow=0;
  if(this.pixel!==1){this.pixel=1;this.resize()}
 }
 load(course){
  if(this.course===course)return;
  this.resetBudget();
  this.water?.dispose();
  if(this.scene)dispose(this.scene);
  this.course=course;this.showID=-1;this.race=null;this.fx=null;
  const scene=this.scene=new T.Scene(),group=new T.Group();
  this.sky=backdrop(scene,course);
  this.crew=new T.Group();scene.add(this.crew);
  this.roadSurface=road(scene,course);
  const context={course:course.base||course,group,scene,camera:this.cam,sky:this.sky.uniforms,random:rand(course.seed)};
  const build=course.scenery??(course.id==='clock'?clock:isCity(course.id)?cities:['frost','forge','canyon','lagoon'].includes(course.id)?wild:future);
  this.scenery=build(context);
  batch(group);scene.add(group);
  if(course.storyFinish)skipHiddenStoryTransforms(group);
  if(course.id==='atlantis')sunbeams(scene,this.sky);
  this.water=water(scene,group,context.course,this.sky,this.renderer);
  this.festival=course.festival?buildFestival(scene,context.course):null;
  this.pip=course.noPassport?null:hitchhiker(scene,context.course);
  this.lightBridge=group.userData.lightBridge;
  // A story meets most of its materials mid-ride, and a first draw waits for
  // its shader. Prepare them all now, while the title card is up.
  this.storyRehearsal=null;
  if(course.storyFinish){
   this.renderer.compile(scene,this.cam);
   this.storyRehearsal=rehearsal(this.renderer,scene,[...scene.children,...group.children].filter(o=>o!==group&&!o.isLight));
  }
 }
 clear(){
  dispose(this.crew);this.crew.clear();this.showID=-1;this.race=null;this.fx=null;this.shipRehearsal=null;
 }
 showroom(id){
  if(this.showID===id)return;
  this.clear();this.showID=id;
  this.hero=vehicle(pilots[id].color,id,this.roadSurface);this.crew.add(this.hero.group);
 }
 grid(race,ghost,ghostPilot=race.me.id){
  this.clear();this.race=race;this.cameraX=race.me.x;
  this.objects=race.racers.map(a=>{
   const o=vehicle(pilots[a.id].color,a.id,this.roadSurface);
   this.crew.add(o.group);return o;
  });
  this.ghost=null;
  if(ghost?.length>1){
   const mesh=makeShip(ghostPilot);
   mesh.traverse(o=>{if(o.material){o.material.transparent=true;o.material.opacity=.28;o.material.depthWrite=false}});
   this.ghost={mesh,ghost};this.crew.add(mesh);
  }
  this.pickups=race.relay?arches(this.crew,race):dressing(this.crew,race);
  this.fx=createFX(this.crew,race);
  if(this.course.storyFinish){
   // The ship first appears a few seconds in.
   this.renderer.compile(this.crew,this.cam,this.scene);
   this.shipRehearsal=rehearsal(this.renderer,this.scene,this.crew.children.flatMap(o=>o.children.length?[...o.children]:o));
  }
 }
 adapt(dt){
  if(this.quality!=='auto'||dt>.18||dt<.001||this.rehearsing)return;
  // A steady 45–48 fps still has headroom to gain from a smaller buffer.
  this.slow=clamp(this.slow+(dt>.0205?1:-.55),0,31);
  if(this.slow>28&&this.pixel>.6){this.pixel=Math.max(.58,this.pixel*.84);this.resize();this.slow=0}
 }
 draw(dt,view='home',motion=true,shot=null){
  this.clock+=dt;
  const t=this.clock,cam=this.cam,c=this.course;
  const wide=this.w/this.h>1.18;
  const idle=motion?t:0;
  // A handspan near plane consumed almost all available precision in
  // the first few metres. Keep the depth range tight on long city shots.
  cam.near=view==='atlas'||view==='lookout'||shot?.kind==='landmark'?1.5:1;
  cam.clearViewOffset();
  let trigger=cam;
  if(view==='festival'){
   landmarkCamera(cam,shot.stop,shot.t);
   const x=this.seam==='vertical'?.25:shot.preview&&wide?-.19:0;
   const y=this.seam==='horizontal'?.25:shot.preview&&!wide?.17:0;
   if(x||y)cam.setViewOffset(this.w,this.h,this.w*x,this.h*y,this.w,this.h);
   trigger=undefined;
  }else if(view==='lookout'){
   landmarkCamera(cam,shot.stop,shot.t);
   cam.fov+=(1-shot.zoom)*19-(wide?12:0)*shot.zoom;
   const x=this.seam==='vertical'?.25:shot.offset;
   cam.setViewOffset(this.w,this.h,this.w*x,this.h*(this.seam==='horizontal'?.21:.015),this.w,this.h);
   trigger=undefined;
  }else if(view==='atlas'){
   landmarkCamera(cam,shot.stop,shot.t);
   cam.setViewOffset(this.w,this.h,this.seam==='vertical'?this.w*.25:0,this.h*(this.seam==='horizontal'?.24:.10),this.w,this.h);
   trigger=c.storyFinish?{s:(shot.stop.preview??shot.stop.at)*c.length}:undefined;
  }else if(view==='home'||view==='pilot'){
   const f=c.at(13),hero=this.hero;
   hero.group.position.copy(f.p);
   hero.group.quaternion.copy(f.q);hero.ground(13);
   hero.body.rotation.y=2.27+.17*Math.cos(idle*.41);
   hero.body.rotation.z=Math.sin(idle*1.2)*.043;
   animate(hero,idle,0,0,0,1.55+.16*Math.sin(idle*1.85));
   const focus=f.p.clone().addScaledVector(f.up,1.43);
   const dist=wide?Math.max(6.9,10.6/cam.aspect):Math.max(7.9,5.6/cam.aspect);
   cam.position.copy(focus).addScaledVector(f.forward,-dist).addScaledVector(f.up,wide?1.73:1.94);
   cam.up.set(0,1,0);cam.lookAt(focus);
   cam.fov=wide?42:51;
   cam.setViewOffset(this.w,this.h,wide?-this.w*.218:this.seam==='vertical'?-this.w*.24:0,this.h*(wide?-.062:view==='home'?.093:.152),this.w,this.h);
  }else if(view==='track'){
   const f=c.at(10),target=c.at(140);
   cam.position.copy(f.p).addScaledVector(f.up,8.7).addScaledVector(f.right,3.7*Math.sin(idle*.19));
   cam.up.set(0,1,0);cam.lookAt(target.p);cam.fov=59;
   // Leave the vanishing point in the open part of the circuit picker.
   const split=this.w>=760||this.w>=540&&this.w>this.h;
   const offset=this.h<=500&&this.w>=540?.26:.23;
   cam.setViewOffset(this.w,this.h,split?-this.w*offset:0,this.h*(split?.109:.32),this.w,this.h);
  }else{
   const r=this.race,review=view==='review'?shot:null,a=review?review.pilot:r.me;
   const angle=shot?shot.kind:this.angle;
   this.pickups(idle,a.s,motion,review);
   for(let i=0;i<r.racers.length;i++){
    const b=review?a:r.racers[i],o=this.objects[i],isMe=b===a;
    const d=wrap(b.s-a.s+18,c.length)-18;
    const portraitLap=r.done&&(view==='finish'||view==='results');
    o.group.visible=isMe?(portraitLap||angle!=='nose'):(!shot&&!portraitLap&&d<330&&(d>-3||Math.abs(a.x-b.x)>4));
    if(!o.group.visible)continue;
    const f=c.at(b.s,b.x);
    o.group.position.copy(f.p);o.group.quaternion.copy(f.q);o.ground(b.s);
    o.body.rotation.y=-b.vx*.011-b.steer*(b.drifting?.28:.055);
    o.body.rotation.z=-b.steer*(b.drifting?.43:.29)*clamp(b.speed/38)+(motion?Math.sin(t*3+i)*.018:0);
    o.body.rotation.x=(b.boost>0?.042:.012)*clamp(b.speed/32);
    animate(o,t,clamp(b.speed/101),clamp(b.boost*4),b.steer,1.29+(motion?.077*Math.sin(t*3.4+i):0));
    o.ring.visible=b.pulse>0;o.ring.scale.setScalar(2+(.56-b.pulse)*75);o.ring.material.opacity=b.pulse*1.6;
    o.veil.visible=b.guard>0;o.veil.rotation.y=t*.57;
   }
   if(this.ghost){
    const {ghost,mesh}=this.ghost;
    const ix=Math.floor(r.time*10),u=ghost[ix],v=ghost[ix+1];
    mesh.visible=!r.done&&!!v&&Math.abs(a.s-u[0])<300&&Math.abs(a.s-u[0])+Math.abs(a.x-u[1])>2;
    if(mesh.visible){
     const z=r.time*10-ix,f=c.at(u[0]+(v[0]-u[0])*z,u[1]+(v[1]-u[1])*z,1.32);
     mesh.position.copy(f.p);mesh.quaternion.copy(f.q);
    }
   }
   const intensity=motion?clamp(a.speed/104):.4;
   const f=c.at(a.s),tracking=c.at(a.s+3.4);
   if(!review)this.cameraX+=(a.x-this.cameraX)*(1-Math.exp(-11*dt));
   const portrait=cam.aspect<.9;
   const high=angle==='high',nose=angle==='nose';
   const pull=nose?-1.9:(portrait?11.7:9.1)+.66*intensity+(high?4:0);
   // Keep high chase steady below the 8.5 m timing gantry in both orientations.
   const chaseHeight=high?7.2:portrait?5.06:4.24;
   cam.position.copy(f.p).addScaledVector(f.right,this.cameraX*.86).addScaledVector(f.forward,-pull).addScaledVector(f.up,chaseHeight);
   const target=tracking.p.clone().addScaledVector(tracking.forward,11.4).addScaledVector(tracking.right,a.x*.81).addScaledVector(tracking.up,1.63);
   if(nose){
    cam.position.copy(f.p).addScaledVector(f.right,a.x).addScaledVector(f.forward,1.95).addScaledVector(f.up,1.89);
    target.copy(tracking.p).addScaledVector(tracking.forward,24).addScaledVector(tracking.right,a.x+a.vx*.25).addScaledVector(tracking.up,1.59);
   }
   cam.up.set(0,1,0).lerp(f.up,motion?.64:.33).normalize();
   if(motion&&a.wall>.24)cam.position.y+=Math.sin(t*175)*.076;
   cam.lookAt(target);
   const demand=(nose?78:portrait?70+clamp((.78-cam.aspect)*30,0,5):60)+intensity*7+(motion?clamp(a.boost*5)*8:0);
   cam.fov=view==='grid'?demand:cam.fov+(demand-cam.fov)*(1-Math.exp(-dt*6));
   if(review){
    // Hover above the lane, then widen to show the gate and the cockpit
    // together. Ignore the normal chase filter while looking at past poses.
    const d=Math.abs(a.s-review.gate.s);
    const blend=clamp(1-d/38);
    const x=a.x+(review.gate.x-a.x)*.5*blend;
    const h=6.3+3*blend;
    const extent=(review.gate.radius+Math.abs(a.x-x)+1.4);
    const pull=clamp(extent/Math.min(1,cam.aspect)*1.37,11.5,30);
    cam.position.copy(f.p).addScaledVector(f.right,x).addScaledVector(f.forward,-pull).addScaledVector(f.up,h);
    target.copy(f.p).addScaledVector(f.right,x).addScaledVector(f.up,2.1).addScaledVector(f.forward,(1-blend)*8);
    cam.up.copy(f.up);cam.lookAt(target);cam.fov=portrait?74:57;
   }else if(shot){
    // Keep the airport approach tied to the pilot, even on a skyline cut.
    trigger={touring:true,s:a.s,ride:a.ride,position:f.p.clone().addScaledVector(f.forward,-9.65).addScaledVector(f.up,4.24)};
    if(angle==='landmark')landmarkCamera(cam,shot.stop,shot.t);
    else if(shot.t!=null)pilotCamera(cam,c,a,shot);
    else cam.fov=demand;
   }else if(r.done&&(view==='finish'||view==='results')){
    // Swing from the chase position to a low three-quarter tracking shot.
    // The camera circles in the road's moving frame, even on steep banks.
    const k=motion?clamp((r.victoryTime-.38)/2.1):0;
    const arc=2.53*k*k*(3-2*k);
    const radius=(portrait?10.6:8.6)-1.6*k;
    const x=clamp(a.x+Math.sin(arc)*radius,-11,11);
    cam.position.copy(f.p).addScaledVector(f.right,x).addScaledVector(f.forward,-Math.cos(arc)*radius).addScaledVector(f.up,4.25-k*1.2);
    cam.lookAt(f.p.clone().addScaledVector(f.right,a.x).addScaledVector(f.up,1.62).addScaledVector(f.forward,3.4*(1-k)));
    cam.fov=(portrait?70:61)-k*14;
    if(view==='results'&&wide)cam.setViewOffset(this.w,this.h,-this.w*.22,0,this.w,this.h);
    else if(view==='results')cam.setViewOffset(this.w,this.h,0,this.h*.27,this.w,this.h);
   }
   if(this.seam==='vertical')cam.setViewOffset(this.w,this.h,this.w*.168,0,this.w,this.h);
   else if(this.seam==='horizontal')cam.setViewOffset(this.w,this.h,0,this.h*.234,this.w,this.h);
   else if(portrait&&view!=='results'&&!shot)cam.setViewOffset(this.w,this.h,0,this.h*.05,this.w,this.h);
  }
  cam.updateProjectionMatrix();
  if(this.fx&&view!=='track'&&view!=='atlas')this.fx(t,dt,cam,this.objects,motion);
  this.sky(cam,idle,this.quality);
  this.scenery?.(idle,motion?dt:0,trigger);
  if(this.festival){
   const show=view==='festival';
   this.festival(show?shot.time:idle,{
    motion,saver:this.quality==='low'||this.quality==='saver',show,
    charge:show?1:(this.race?.relay?.hits??0)/15
   });
  }
  this.pip?.animate(idle,cam);
  this.water?.update(cam,this.quality,this.pixel,view,shot);
  // Whoever starts early finishes the rehearsal in the opening shot, one part
  // a frame. Those frames say nothing about the device, so adapt() skips them.
  const budget=view==='atlas'?10:0;
  this.rehearsing=!!(this.shipRehearsal?.(cam,budget)||this.storyRehearsal?.(cam,budget));
  this.renderer.render(this.scene,cam);
 }
}
